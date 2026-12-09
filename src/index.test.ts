import { expect, it } from "vitest";
import * as api from "./index";

// The public surface is deliberately small: one factory, so every call site
// states which presets it uses, plus the shipped presets. Anything else (such
// as the edit distance) is internal and free to change.
it("exports only createEmailDomainSuggester and the five presets at run time", () => {
  expect(Object.keys(api).sort()).toEqual(
    [
      "BR_PROVIDERS",
      "ES_PROVIDERS",
      "GLOBAL_PROVIDERS",
      "JP_CARRIERS",
      "JP_PROVIDERS",
      "createEmailDomainSuggester",
    ].sort(),
  );
});
