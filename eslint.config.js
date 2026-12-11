const js = require("@eslint/js");
const { defineConfig, globalIgnores } = require("eslint/config");
const tseslint = require("typescript-eslint");
const reactHooks = require("eslint-plugin-react-hooks");
const globals = require("globals");

module.exports = defineConfig([
  globalIgnores([
    "**/dist/**", "**/node_modules/**", "**/e2e/**", "**/evidence/**",
    "**/.debug/**", "**/.turbo/**", "**/routeTree.gen.ts",
  ]),
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommended],
    rules: { "@typescript-eslint/no-unused-vars": "warn" },
  },
  {
    files: ["apps/api/**/*", "packages/shared/**/*", "apps/web/test/**/*"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["apps/web/**/*.{js,jsx,ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  {
    files: ["apps/web/test/**/*.{ts,tsx}"],
    rules: { "react-hooks/globals": "warn" },
  },
]);
