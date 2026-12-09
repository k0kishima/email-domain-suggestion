import { describe, expect, it } from "vitest";
import { editDistance } from "./edit-distance";
import {
  BR_PROVIDERS,
  ES_PROVIDERS,
  GLOBAL_PROVIDERS,
  JP_CARRIERS,
  JP_PROVIDERS,
} from "./presets";
import { createEmailDomainSuggester, type DomainPreset } from "./suggester";

// When one of these tests fails after a data change, fix the data rather than
// the test: a real domain that some preset would "correct" goes into that
// preset's `accepted`.

const SHIPPED: Record<string, DomainPreset> = {
  GLOBAL_PROVIDERS,
  JP_PROVIDERS,
  JP_CARRIERS,
  ES_PROVIDERS,
  BR_PROVIDERS,
};

const presetEntries = Object.entries(SHIPPED);

const everyShippedDomain = presetEntries.flatMap(([, preset]) => [
  ...preset.targets,
  ...(preset.accepted ?? []),
]);

describe.each(presetEntries)("%s", (_name, preset) => {
  const targets = preset.targets;
  const accepted = preset.accepted ?? [];
  const all = [...targets, ...accepted];

  it("lists every domain in lower case", () => {
    for (const domain of all) expect(domain).toBe(domain.toLowerCase());
  });

  it("lists no domain twice, and none in both targets and accepted", () => {
    expect(new Set(all).size).toBe(all.length);
  });

  it("only accepts domains exactly one edit from one of its own targets", () => {
    for (const domain of accepted) {
      const near = targets.filter(
        (target) => editDistance(domain, target) === 1,
      );
      expect(near, domain).not.toEqual([]);
    }
  });

  it("used on its own, takes every domain in every shipped preset as typed", () => {
    const suggest = createEmailDomainSuggester({ presets: [preset] });
    for (const domain of everyShippedDomain) {
      expect(suggest(`someone@${domain}`), domain).toBeNull();
    }
  });

  it("is frozen, together with its arrays", () => {
    expect(Object.isFrozen(preset)).toBe(true);
    expect(Object.isFrozen(preset.targets)).toBe(true);
    if (preset.accepted !== undefined) {
      expect(Object.isFrozen(preset.accepted)).toBe(true);
    }
  });
});
