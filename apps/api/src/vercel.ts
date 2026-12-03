// Vercel serverless entry. Bundled by tsup into dist/vercel.js, which
// api/index.js loads; the bundle inlines the TypeScript workspace packages.
import { createApp } from "./app";

export default createApp();
