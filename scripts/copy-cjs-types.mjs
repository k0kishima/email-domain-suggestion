// Copies dist/index.d.ts to dist/index.d.cts after `vite build`.
//
// The package's `exports` point CJS consumers at `index.d.cts` so TypeScript
// treats the types as describing a CommonJS module. The API has named exports
// only (no default export), so the ESM and CJS declarations are identical and
// a plain copy is correct.
import { copyFileSync } from "node:fs";

const dist = new URL("../dist/", import.meta.url);
copyFileSync(new URL("index.d.ts", dist), new URL("index.d.cts", dist));
console.log("copied dist/index.d.ts -> dist/index.d.cts");
