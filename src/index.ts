/**
 * Public API. The only entry point is `createEmailDomainSuggester`, so every
 * call site states which presets it checks against; the edit distance is an
 * implementation detail and is deliberately not exported. `index.test.ts`
 * pins the exported names.
 */
export { createEmailDomainSuggester } from "./suggester";
export type {
  DomainPreset,
  EmailDomainSuggester,
  EmailDomainSuggesterOptions,
} from "./suggester";
export {
  BR_PROVIDERS,
  ES_PROVIDERS,
  GLOBAL_PROVIDERS,
  JP_CARRIERS,
  JP_PROVIDERS,
} from "./presets";
