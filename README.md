# email-domain-suggestion

Suggests a correction for a mistyped domain in an email address.

```ts
suggest("someone@gnail.com"); // "someone@gmail.com"
```

It only corrects a domain that is **exactly one edit** away from a well-known mail domain
(one letter inserted, deleted, replaced, or two neighbouring letters swapped). Going further
"corrects" real domains into other real domains: `yahoo.fr` is two edits from `yahoo.es`, and
someone who typed `yahoo.fr` almost certainly meant it. One edit catches the typos people
actually make (`gnail.com`, `gmial.com`, `gmail.co`) while leaving other real domains alone.

The package contains only that decision. It has no runtime dependencies and uses no DOM,
Node.js or React Native APIs, so it runs in browsers, Node.js and React Native alike. How the
suggestion is shown is up to your app; see [Recommended UX](#recommended-ux).

## Install

```sh
npm install email-domain-suggestion
# or
pnpm add email-domain-suggestion
# or
yarn add email-domain-suggestion
```

Both ESM (`import`) and CommonJS (`require`) are supported.

## Usage

Create a suggester once and call it with what the user typed. It returns the address with the
domain corrected, or `null` when there is nothing to suggest.

```ts
import { createEmailDomainSuggester } from "email-domain-suggestion";

const suggest = createEmailDomainSuggester();

suggest("someone@gnail.com"); // "someone@gmail.com"
suggest("someone@gmial.com"); // "someone@gmail.com"
suggest("  Some.One@GNAIL.com "); // "Some.One@gmail.com"
suggest("someone@gmail.com"); // null (already a known domain)
suggest("someone@ymail.com"); // null (a real domain, taken as typed)
suggest("not an email"); // null
```

The default covers global providers only. Add the presets for the regions or carriers your
users are in:

```ts
import {
  createEmailDomainSuggester,
  GLOBAL_PROVIDERS,
  JP_CARRIERS,
  JP_PROVIDERS,
} from "email-domain-suggestion";

const suggest = createEmailDomainSuggester({
  presets: [GLOBAL_PROVIDERS, JP_PROVIDERS, JP_CARRIERS],
});

suggest("someone@yahoo.co.pj"); // "someone@yahoo.co.jp"
```

With the default suggester, `someone@yahoo.co.pj` returns `null`, because `yahoo.co.jp` is
not in `GLOBAL_PROVIDERS`.

## Presets

A preset is plain data:

- `targets`: domains a mistyped domain is corrected toward, most used first.
- `accepted`: real mail domains exactly one edit away from one of the `targets`. They are
  taken as typed and never corrected (without them, `ymail.com` would be "corrected" to
  `gmail.com`).

| Preset             | `targets` (in this order)                                                                                                  | `accepted`                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `GLOBAL_PROVIDERS` | `gmail.com`, `yahoo.com`, `hotmail.com`, `outlook.com`, `icloud.com`, `live.com`, `aol.com`, `proton.me`, `protonmail.com` | `ymail.com`, `mail.com`, `email.com`                                                                                     |
| `JP_PROVIDERS`     | `yahoo.co.jp`, `hotmail.co.jp`, `outlook.jp`                                                                               | none                                                                                                                     |
| `JP_CARRIERS`      | `docomo.ne.jp`, `ezweb.ne.jp`, `softbank.ne.jp`                                                                            | none                                                                                                                     |
| `ES_PROVIDERS`     | `hotmail.es`, `yahoo.es`, `outlook.es`                                                                                     | `hotmail.se`, `hotmail.rs`, `yahoo.se`, `outlook.se`, `outlook.ee`                                                       |
| `BR_PROVIDERS`     | `yahoo.com.br`, `hotmail.com.br`, `outlook.com.br`                                                                         | `yahoo.com.ar`, `yahoo.com.tr`, `hotmail.com.ar`, `hotmail.com.tr`, `outlook.com.ar`, `outlook.com.tr`, `outlook.com.gr` |

When `presets` is omitted, only `GLOBAL_PROVIDERS` is used. Regional and carrier presets are
always added by you. If the default included every preset and you removed the ones you do not
want, a preset added in a later version would silently start making suggestions in an app that
never asked for it.

## Custom domains

There are no special options for adding or removing domains. A preset is a plain object, so:

Add your own domains by putting your own preset in the list:

```ts
import {
  createEmailDomainSuggester,
  GLOBAL_PROVIDERS,
} from "email-domain-suggestion";

const suggest = createEmailDomainSuggester({
  presets: [GLOBAL_PROVIDERS, { targets: ["example.com"] }],
});

suggest("someone@exmaple.com"); // "someone@example.com"
```

Remove domains from a shipped preset by building a new preset from it:

```ts
import {
  createEmailDomainSuggester,
  ES_PROVIDERS,
  GLOBAL_PROVIDERS,
} from "email-domain-suggestion";

const suggest = createEmailDomainSuggester({
  presets: [
    GLOBAL_PROVIDERS,
    {
      ...ES_PROVIDERS,
      targets: ES_PROVIDERS.targets.filter((d) => d !== "yahoo.es"),
    },
  ],
});
```

Your own preset can have `accepted` too, for real domains one edit from your `targets` that
must not be corrected.

## How it decides

1. The input is trimmed and split at its **last** `@`. If there is no `@`, or it is the first
   or the last character, the result is `null`.
2. Only the part after `@` (the domain) is checked, case-insensitively: it is lower-cased.
   The part before `@` is returned exactly as typed.
3. If the domain is one of the `targets` or `accepted` of **any** preset in use, the result
   is `null`.
4. Otherwise the correction targets of all presets are put in one list: presets in the order
   of the `presets` array, and within each preset its `targets` in order (a domain listed
   twice keeps its first position). The first target exactly one edit from the domain wins,
   and the result is `local@target`. If none is one edit away, the result is `null`.

"One edit" is the Optimal String Alignment distance: inserting, deleting or replacing one
character, or swapping two neighbouring characters, each count as one. Because a swap is one
edit, `gmial.com` is caught. Only a distance of exactly one produces a suggestion; at two,
real domains start being corrected into other real domains (`yahoo.fr` into `yahoo.es`).

Because earlier presets win, put the preset whose domains matter most to your users first.

## Recommended UX

The package only decides; how the suggestion appears is up to your app (React Native and the
web differ, and the wording belongs in your app's translations). What works well:

- **Show it when the field loses focus, not while typing.** While typing, `gmail.co` is just
  `gmail.com` half-typed, and a suggestion there would be noise.
- **On submit, show any suggestion the user has not seen yet, and do not submit that time.**
  After the user has seen it, submitting again goes through with the address as typed.
- **It is a warning, never a block.** Offer "Did you mean someone@gmail.com?" with a way to
  accept it, and always let the user continue with what they typed.

A sketch of that flow:

```ts
let shown: string | null = null; // the suggestion the user has already seen

function onBlur(email: string) {
  shown = suggest(email);
  showHint(shown); // your UI; hides the hint when null
}

function onSubmit(email: string) {
  const suggestion = suggest(email);
  if (suggestion !== null && suggestion !== shown) {
    shown = suggestion;
    showHint(suggestion);
    return; // shown once; the next submit goes through
  }
  submit(email);
}
```

## Limitations

- Mistakes before the `@` cannot be detected. `jhon@gmail.com` is a valid address as far as
  this package can tell.
- A short target such as `aol.com` or `live.com` can be one edit from an unrelated real
  domain (a company's own domain, for example) that no preset lists. Such an address gets a
  wrong suggestion, which is why the suggestion must stay a warning the user can dismiss and
  continue past.
- Only domains in the presets you use are known. A typo of any other domain gets no
  suggestion.

## Adding a domain

- **`targets`** are for major providers only: domains a large share of users have. Every
  target makes new suggestions appear for every domain one edit from it, so each one has a
  cost.
- **`accepted`** takes a domain only if it is a real mail domain **exactly one edit** from one
  of the `targets` of the **same preset**. A domain two or more edits away never gets a
  suggestion anyway, so listing it changes nothing; without this rule there would be no answer
  to "should every real domain in the world be listed?".
- The test suite checks that the presets follow these rules, so a domain that does not belong
  fails the tests.
- Bump the version as described in [Versioning](#versioning) and add a CHANGELOG entry.

## Versioning

This package follows [Semantic Versioning](https://semver.org/). While it is at 0.x:

- **Minor** (0.x.0): adding to a preset's `targets`, adding a preset, adding to the API.
- **Patch** (0.x.y): adding to a preset's `accepted` (fixing a false suggestion), and bug fixes.

Adding a target changes behaviour for existing users: addresses that got no suggestion before
can get one now. Since `^0.1.0` accepts only 0.1.x, such a change is never picked up without
you raising the version range yourself.

## Releasing

Releases are made by [`.github/workflows/release.yml`](.github/workflows/release.yml) on every
push to `main`:

- If the `version` in `package.json` is not on npm yet, it is published with npm Trusted
  Publishing (OIDC; no npm token is stored anywhere).
- Separately, if the tag `v<version>` does not exist yet, the tag and a GitHub Release with
  generated notes are created.

Both run only after the same checks as CI (lint, typecheck, test, build, `test:dist`) pass.

### Every release

1. Raise `version` in `package.json` following [Versioning](#versioning) and add the entry to
   `CHANGELOG.md`.
2. Merge it into `main`. The workflow publishes, tags and creates the GitHub Release.

### The first release (0.1.0) only

A Trusted Publisher can only be registered for a package that already exists on npm, so the
first version is published by hand:

1. From the commit that is (or will be) on `main`, run the checks and publish:

   ```sh
   pnpm install --frozen-lockfile
   pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:dist
   npm login
   npm publish
   ```

2. On npmjs.com, open the package's settings and add a Trusted Publisher: **GitHub Actions**,
   owner `k0kishima`, repository `email-domain-suggestion`, workflow `release.yml`.
3. Push to `main` (or, if that commit is already on `main` and its release run failed at the
   publish step, re-run it). The workflow sees 0.1.0 on npm and skips publishing, but still
   creates the tag `v0.1.0` and its GitHub Release, because the tag is checked separately.

Trusted Publishing also checks that `repository` in `package.json` points to
`github.com/k0kishima/email-domain-suggestion`.

## License

[MIT](LICENSE)
