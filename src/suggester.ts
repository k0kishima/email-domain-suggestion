import { editDistance } from "./edit-distance";
import { GLOBAL_PROVIDERS } from "./presets";

/**
 * One set of mail domains: where typos are corrected to, and which real
 * look-alikes are left as typed.
 *
 * A preset is plain data on purpose. Adding your own domains means putting
 * your own object in `presets`; dropping some of a shipped preset's domains is
 * `{ ...P, targets: P.targets.filter(...) }`. There are no dedicated options
 * such as `extraDomains` or `exclude`, because plain data already covers both.
 */
export interface DomainPreset {
  /** Domains a mistyped domain is corrected toward, most used first. Lower case. */
  readonly targets: readonly string[];
  /**
   * Real mail domains exactly one edit away from one of `targets`; taken as
   * typed, never corrected.
   *
   * Only domains within one edit of this preset's own `targets` belong here.
   * A domain two or more edits from every target is never corrected anyway,
   * so listing it changes nothing; without this rule there would be no answer
   * to "should every real domain in the world be listed?".
   */
  readonly accepted?: readonly string[];
}

export interface EmailDomainSuggesterOptions {
  /**
   * Defaults to `[GLOBAL_PROVIDERS]`. Earlier presets win when a typo is one
   * edit from two targets.
   *
   * Regional and carrier presets are opt-in: they are never part of the
   * default, so a preset added in a later version cannot silently start
   * correcting addresses in an existing app. Pass `[]` to get a suggester that
   * never suggests anything.
   */
  readonly presets?: readonly DomainPreset[];
}

/** The address with its domain corrected, or `null` when there is nothing to suggest. */
export type EmailDomainSuggester = (email: string) => string | null;

/**
 * Creates a function that suggests a corrected address when the domain looks
 * like a single slip on one of the presets' target domains (`gnail.com`,
 * `gmail.con`, `gmial.com`, `yahoo.co.pj`), and returns `null` otherwise.
 *
 * Rules, chosen so a suggestion stays rare and is almost always right:
 * - Only the part after the last `@` is examined, case-insensitively. The
 *   part before the `@` is returned exactly as typed (after trimming the
 *   whole input); a mistake there cannot be detected this way at all.
 * - Only a domain exactly one edit away (insertion, deletion, substitution,
 *   or a swap of two neighbouring characters) from a target is corrected.
 *   Allowing two edits would "correct" real domains of other countries, e.g.
 *   `yahoo.fr` into `yahoo.es`.
 * - A domain listed in any preset's `targets` or `accepted` is taken as typed.
 *
 * Combining presets: targets are tried in the order of `presets`, then in the
 * order of each preset's `targets` (a duplicate keeps its first position), and
 * the first target one edit away wins. The set of domains taken as typed is
 * the union of every preset's `targets` and `accepted`. So a domain that is
 * `accepted` in one preset and a target in another is consistent: typed
 * exactly it is accepted, and a typo of it is corrected toward it.
 *
 * The combined lists are built once here, not on every call.
 */
export function createEmailDomainSuggester(
  options?: EmailDomainSuggesterOptions,
): EmailDomainSuggester {
  const presets = options?.presets ?? [GLOBAL_PROVIDERS];
  const targets: string[] = [];
  const acceptedAsTyped = new Set<string>();
  for (const preset of presets) {
    for (const target of preset.targets) {
      const domain = target.toLowerCase();
      if (!acceptedAsTyped.has(domain)) targets.push(domain);
      acceptedAsTyped.add(domain);
    }
  }
  for (const preset of presets) {
    for (const domain of preset.accepted ?? []) {
      acceptedAsTyped.add(domain.toLowerCase());
    }
  }

  return (email: string): string | null => {
    const trimmed = email.trim();
    const at = trimmed.lastIndexOf("@");
    if (at <= 0 || at === trimmed.length - 1) return null;
    const local = trimmed.slice(0, at);
    const domain = trimmed.slice(at + 1).toLowerCase();
    if (acceptedAsTyped.has(domain)) return null;
    const match = targets.find((target) => editDistance(domain, target) === 1);
    return match === undefined ? null : `${local}@${match}`;
  };
}
