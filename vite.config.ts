import { defineConfig } from "vitest/config";
import dts from "vite-plugin-dts";

// Library build: one entry, published as both ESM (`dist/index.js`) and CJS
// (`dist/index.cjs`) so bundlers, Node, React Native (Metro) and CJS test
// runners can all load it without configuration. Output is left unminified so
// the shipped code stays readable in stack traces and node_modules.
// `dist/index.d.cts` is copied from `dist/index.d.ts` by
// `scripts/copy-cjs-types.mjs` after this build.
export default defineConfig({
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es", "cjs"],
      fileName: (format) => (format === "es" ? "index.js" : "index.cjs"),
    },
    sourcemap: true,
    minify: false,
  },
  plugins: [
    dts({
      tsconfigPath: "./tsconfig.build.json",
      // Bundle all declarations into a single dist/index.d.ts (api-extractor;
      // this option was called `rollupTypes` before vite-plugin-dts 5). A
      // single file has no extensionless relative imports, which consumers
      // using `moduleResolution: "node16"` could not resolve.
      bundleTypes: true,
      exclude: ["src/**/*.test.ts"],
    }),
  ],
  test: {
    include: ["src/**/*.test.ts"],
  },
});
