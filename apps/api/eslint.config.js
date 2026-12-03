const nodeConfig = require("@sanchay/config/eslint/node");

/** @type {import("eslint").Linter.Config[]} */
module.exports = [
  // Tool config files sit outside tsconfig's "src" include, so typed linting can't parse them.
  { ignores: ["*.config.ts"] },
  ...nodeConfig,
];
