/**
 * The domain presets shipped with the package.
 *
 * Every preset follows the same two rules, which `presets.test.ts` enforces:
 * - `accepted` lists only real mail domains exactly one edit away from one of
 *   the same preset's `targets`; a domain further away is never corrected, so
 *   listing it would change nothing.
 * - Whichever preset is used on its own, it never suggests anything for a
 *   domain listed in any shipped preset. An app that did not pick, say,
 *   `ES_PROVIDERS` must still not have `hotmail.se` "corrected" by another
 *   preset. When adding a domain, a failure of that test tells you which
 *   preset's `accepted` it also has to go into.
 *
 * Real domains of uncertain use (`outlook.se`, `outlook.ee`) are accepted too:
 * correcting a real address by mistake does more harm than missing one typo.
 *
 * Presets and their arrays are frozen so no caller can change the shared data
 * every other suggester in the process reads.
 */
import type { DomainPreset } from "./suggester";

function freezePreset(
  targets: readonly string[],
  accepted?: readonly string[],
): DomainPreset {
  return Object.freeze(
    accepted === undefined
      ? { targets: Object.freeze([...targets]) }
      : {
          targets: Object.freeze([...targets]),
          accepted: Object.freeze([...accepted]),
        },
  );
}

/**
 * Worldwide mail providers. The default preset when `presets` is omitted.
 *
 * `accepted`:
 * - `ymail.com` (Yahoo): one substitution from `gmail.com`.
 * - `mail.com`: one deletion from `gmail.com`.
 * - `email.com`: one substitution from `gmail.com`.
 */
export const GLOBAL_PROVIDERS: DomainPreset = freezePreset(
  [
    "gmail.com",
    "yahoo.com",
    "hotmail.com",
    "outlook.com",
    "icloud.com",
    "live.com",
    "aol.com",
    "proton.me",
    "protonmail.com",
  ],
  ["ymail.com", "mail.com", "email.com"],
);

/**
 * Mail providers' Japanese domains. No real domain sits one edit from these
 * targets, so `accepted` is absent.
 */
export const JP_PROVIDERS: DomainPreset = freezePreset([
  "yahoo.co.jp",
  "hotmail.co.jp",
  "outlook.jp",
]);

/**
 * Japanese mobile carriers' mail domains. No real domain sits one edit from
 * these targets, so `accepted` is absent.
 */
export const JP_CARRIERS: DomainPreset = freezePreset([
  "docomo.ne.jp",
  "ezweb.ne.jp",
  "softbank.ne.jp",
]);

/**
 * Mail providers' Spanish domains.
 *
 * `accepted` (Swedish, Serbian and Estonian domains of the same providers):
 * - `hotmail.se`: neighbouring letters of `hotmail.es` swapped.
 * - `hotmail.rs`: one substitution from `hotmail.es`.
 * - `yahoo.se`: neighbouring letters of `yahoo.es` swapped.
 * - `outlook.se`: neighbouring letters of `outlook.es` swapped.
 * - `outlook.ee`: one substitution from `outlook.es`.
 */
export const ES_PROVIDERS: DomainPreset = freezePreset(
  ["hotmail.es", "yahoo.es", "outlook.es"],
  ["hotmail.se", "hotmail.rs", "yahoo.se", "outlook.se", "outlook.ee"],
);

/**
 * Mail providers' Brazilian domains.
 *
 * `accepted` (Argentine, Turkish and Greek domains of the same providers),
 * each one substitution from the Brazilian domain of the same provider:
 * - `yahoo.com.ar`, `yahoo.com.tr`: from `yahoo.com.br`.
 * - `hotmail.com.ar`, `hotmail.com.tr`: from `hotmail.com.br`.
 * - `outlook.com.ar`, `outlook.com.tr`, `outlook.com.gr`: from `outlook.com.br`.
 */
export const BR_PROVIDERS: DomainPreset = freezePreset(
  ["yahoo.com.br", "hotmail.com.br", "outlook.com.br"],
  [
    "yahoo.com.ar",
    "yahoo.com.tr",
    "hotmail.com.ar",
    "hotmail.com.tr",
    "outlook.com.ar",
    "outlook.com.tr",
    "outlook.com.gr",
  ],
);
