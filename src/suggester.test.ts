import { describe, expect, it } from "vitest";
import {
  BR_PROVIDERS,
  ES_PROVIDERS,
  GLOBAL_PROVIDERS,
  JP_CARRIERS,
  JP_PROVIDERS,
} from "./presets";
import { createEmailDomainSuggester } from "./suggester";

const ALL_PRESETS = [
  GLOBAL_PROVIDERS,
  JP_PROVIDERS,
  JP_CARRIERS,
  ES_PROVIDERS,
  BR_PROVIDERS,
];

describe("createEmailDomainSuggester with no arguments (GLOBAL_PROVIDERS only)", () => {
  const suggest = createEmailDomainSuggester();

  it.each([
    ["someone+qa2@gnail.com", "someone+qa2@gmail.com"],
    ["a@gmail.con", "a@gmail.com"],
    ["a@gmial.com", "a@gmail.com"],
    ["a@gmai.com", "a@gmail.com"],
    ["a@gmailcom", "a@gmail.com"],
    ["a@hotmial.com", "a@hotmail.com"],
    ["a@icloud.co", "a@icloud.com"],
  ])("corrects a one-edit slip: %s -> %s", (input, expected) => {
    expect(suggest(input)).toBe(expected);
  });

  it.each(["a@yahoo.co.pj", "a@docomo.ne.pj"])(
    "does not correct toward presets that were not chosen (nor toward yahoo.com): %s",
    (input) => {
      expect(suggest(input)).toBeNull();
    },
  );

  it("treats an options object without presets the same as no options", () => {
    const withEmptyOptions = createEmailDomainSuggester({});
    expect(withEmptyOptions("a@gnail.com")).toBe("a@gmail.com");
    expect(withEmptyOptions("a@yahoo.co.pj")).toBeNull();
  });

  it("returns the part before the @ as typed, ignores the domain's case and trims the input", () => {
    expect(suggest("  Some.One@GNAIL.com ")).toBe("Some.One@gmail.com");
  });

  it.each(["", "someone", "someone@", "@gmail.com"])(
    "returns null for an incomplete address: %j",
    (input) => {
      expect(suggest(input)).toBeNull();
    },
  );

  it("accepts only the accepted domain itself, still correcting a typo next to it", () => {
    expect(suggest("a@ymail.com")).toBeNull();
    expect(suggest("a@gmail.con")).toBe("a@gmail.com");
  });

  it("returns null when given its own suggestion back", () => {
    const suggested = suggest("someone@gnail.com");
    expect(suggested).not.toBeNull();
    expect(suggest(suggested!)).toBeNull();
  });
});

describe("createEmailDomainSuggester with the Japanese presets added", () => {
  const suggest = createEmailDomainSuggester({
    presets: [GLOBAL_PROVIDERS, JP_PROVIDERS, JP_CARRIERS],
  });

  it.each([
    ["a@yahoo.co.pj", "a@yahoo.co.jp"],
    ["a@docomo.ne.pj", "a@docomo.ne.jp"],
  ])("corrects a one-edit slip: %s -> %s", (input, expected) => {
    expect(suggest(input)).toBe(expected);
  });
});

describe("createEmailDomainSuggester with every shipped preset leaves alone", () => {
  const suggest = createEmailDomainSuggester({ presets: ALL_PRESETS });

  it.each([
    "gmail.com",
    "yahoo.co.jp",
    "example.com",
    "company.co.jp",
    "gmail.co.uk.example",
  ])("a domain that is a target or far from every target: %s", (domain) => {
    expect(suggest(`someone@${domain}`)).toBeNull();
  });

  // Real domains that other suggestion libraries wrongly "correct" when they
  // allow two edits (e.g. yahoo.fr -> yahoo.es); all are two or more edits
  // from every target here.
  it.each([
    "yahoo.fr",
    "hotmail.co.uk",
    "outlook.de",
    "aol.co.uk",
    "live.ca",
    "proton.ch",
  ])("a real domain that a looser matcher would correct: %s", (domain) => {
    expect(suggest(`someone@${domain}`)).toBeNull();
  });

  // Real domains two or more edits from every target: no preset needs to
  // list them in `accepted`, and they must stay uncorrected.
  it.each([
    "me.com",
    "mac.com",
    "msn.com",
    "gmx.com",
    "gmx.net",
    "gmx.de",
    "live.jp",
    "live.co.uk",
    "googlemail.com",
    "pm.me",
    "i.softbank.jp",
    "au.com",
    "uol.com.br",
    "bol.com.br",
  ])("a real domain two or more edits from every target: %s", (domain) => {
    expect(suggest(`someone@${domain}`)).toBeNull();
  });

  // Real domains one edit from a target, which a plain distance check would
  // "correct" (e.g. yahoo.com.ar -> yahoo.com.br, hotmail.se -> hotmail.es,
  // email.com -> gmail.com).
  it.each([
    "ymail.com",
    "mail.com",
    "email.com",
    "hotmail.se",
    "hotmail.rs",
    "yahoo.se",
    "outlook.se",
    "outlook.ee",
    "yahoo.com.ar",
    "yahoo.com.tr",
    "hotmail.com.ar",
    "hotmail.com.tr",
    "outlook.com.ar",
    "outlook.com.tr",
    "outlook.com.gr",
  ])("a real domain listed as accepted: %s", (domain) => {
    expect(suggest(`someone@${domain}`)).toBeNull();
  });
});

describe("createEmailDomainSuggester with custom presets", () => {
  it("normalises the case of a custom preset's targets", () => {
    const suggest = createEmailDomainSuggester({
      presets: [{ targets: ["Example.ORG"] }],
    });
    expect(suggest("a@exmaple.org")).toBe("a@example.org");
  });

  it("prefers the preset listed first when a typo is one edit from two targets", () => {
    const abc = { targets: ["abc.test"] };
    const abd = { targets: ["abd.test"] };
    expect(
      createEmailDomainSuggester({ presets: [abc, abd] })("x@ab.test"),
    ).toBe("x@abc.test");
    expect(
      createEmailDomainSuggester({ presets: [abd, abc] })("x@ab.test"),
    ).toBe("x@abd.test");
  });

  it.each(["a@gnail.com", "a@gmail.com", "a@yahoo.co.pj", "", "someone"])(
    "never suggests anything with an empty preset list: %j",
    (input) => {
      expect(createEmailDomainSuggester({ presets: [] })(input)).toBeNull();
    },
  );
});
