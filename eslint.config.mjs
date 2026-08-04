import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  globalIgnores([
    ".next/**",
    "build/**",
    "coverage/**",
    "src/component/**",
    "src/legacy-pages/**",
    "src/App.js",
    "src/index.js",
    "src/reportWebVitals.js",
    "src/setupTests.js",
  ]),
]);
