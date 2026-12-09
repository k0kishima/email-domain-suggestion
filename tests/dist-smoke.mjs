// Smoke test for the built package: loads dist/index.js with `import` and
// dist/index.cjs with `require`, and checks that both formats expose the same
// public names and suggest a correction. Also checks that the ESM and CJS
// type declarations exist. Exits non-zero on the first failure.
//
// Run after `pnpm build`: `pnpm test:dist`.
import { existsSync } from "node:fs";
import { createRequire } from "node:module";

const EXPECTED_EXPORTS = [
  "BR_PROVIDERS",
  "ES_PROVIDERS",
  "GLOBAL_PROVIDERS",
  "JP_CARRIERS",
  "JP_PROVIDERS",
  "createEmailDomainSuggester",
];

const failures = [];

function check(label, mod) {
  const names = Object.keys(mod)
    .filter((name) => name !== "default" && name !== "__esModule")
    .sort();
  if (JSON.stringify(names) !== JSON.stringify(EXPECTED_EXPORTS)) {
    failures.push(`${label}: exports ${JSON.stringify(names)}`);
  }
  const suggested = mod.createEmailDomainSuggester?.()("a@gnail.com");
  if (suggested !== "a@gmail.com") {
    failures.push(`${label}: suggested ${JSON.stringify(suggested)}`);
  }
}

const esm = await import(new URL("../dist/index.js", import.meta.url).href);
check("ESM dist/index.js", esm);

const require = createRequire(import.meta.url);
const cjs = require("../dist/index.cjs");
check("CJS dist/index.cjs", cjs);

for (const file of ["index.d.ts", "index.d.cts"]) {
  if (!existsSync(new URL(`../dist/${file}`, import.meta.url))) {
    failures.push(`missing dist/${file}`);
  }
}

if (failures.length > 0) {
  for (const failure of failures) console.error(`FAIL ${failure}`);
  process.exit(1);
}
console.log("dist smoke test passed (ESM and CJS)");
