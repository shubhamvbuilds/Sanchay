import { defineConfig } from "tsup";

// Workspace packages ship TypeScript source, which Node can't load at runtime.
// Bundle them into dist; leave real npm dependencies external.
export default defineConfig({
  entry: { index: "src/index.ts", vercel: "src/vercel.ts" },
  format: ["cjs"],
  platform: "node",
  target: "node20",
  outDir: "dist",
  clean: true,
  sourcemap: true,
  noExternal: [/^@sanchay\//],
});
