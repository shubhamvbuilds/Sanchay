// Vercel serverless entry: every request is rewritten here (see vercel.json)
// and handled by the same Express app that `src/index.ts` serves locally.
import { createApp } from "../src/app";

export default createApp();
