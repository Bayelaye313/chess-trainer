import path from "node:path";
import { defineConfig } from "vitest/config";

// Sous Windows, un dossier courant en « c: » minuscule charge Vitest en double :
// `vi.mock` n'agit plus et les tests écrivent dans la vraie base.
if (/^[a-z]:/.test(process.cwd())) {
  throw new Error(`Lance les tests depuis un chemin en majuscule : cd "${process.cwd()[0].toUpperCase()}${process.cwd().slice(1)}"`);
}

export default defineConfig({
  resolve: {
    // Résout l'alias @/* depuis tsconfig.json, nativement.
    tsconfigPaths: true,
    alias: {
      // `import "server-only"` plante volontairement hors du runtime Next.js
      // (voir src/test/server-only-shim.ts) — sans cet alias, aucun module
      // server/ ne serait testable sous Vitest.
      "server-only": path.resolve(import.meta.dirname, "src/test/server-only-shim.ts"),
    },
  },
  test: {
    // Le domaine et le protocole UCI sont du TypeScript pur : pas besoin de DOM.
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
