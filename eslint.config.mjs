import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Notes et captures locales, hors du dépôt.
    "docs/**",
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Binaires Stockfish recopiés (JS Emscripten minifié) et SQL généré.
    "public/engine/**",
    "drizzle/**",
  ]),
]);

export default eslintConfig;
