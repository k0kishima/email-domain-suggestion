# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this
project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

While at 0.x, adding to a preset's `targets`, adding a preset, or adding to the API is a
**minor** release, because a new target makes existing apps show suggestions they did not show
before. Adding to a preset's `accepted` (fixing a false suggestion) and bug fixes are a
**patch** release.

## [0.1.0] - Unreleased

### Added

- `createEmailDomainSuggester(options?)`, which returns a function that takes an email address
  and returns it with its domain corrected, or `null` when there is nothing to suggest. Only a
  domain exactly one edit (Optimal String Alignment distance) from a known target is corrected;
  the part before `@` is returned as typed.
- `presets` option. When omitted, only `GLOBAL_PROVIDERS` is used. Earlier presets win when a
  typo is one edit from targets in more than one preset.
- Presets `GLOBAL_PROVIDERS`, `JP_PROVIDERS`, `JP_CARRIERS`, `ES_PROVIDERS` and
  `BR_PROVIDERS`, each with correction `targets` and, where needed, `accepted` real domains
  that are never corrected.
- ESM and CommonJS builds.

[0.1.0]: https://github.com/k0kishima/email-domain-suggestion/releases/tag/v0.1.0
