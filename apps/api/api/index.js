// Vercel function: every request is rewritten here (see vercel.json).
// dist/vercel.js is produced by the build command (tsup) before functions are traced.
const mod = require("../dist/vercel.js");

module.exports = mod.default || mod;
