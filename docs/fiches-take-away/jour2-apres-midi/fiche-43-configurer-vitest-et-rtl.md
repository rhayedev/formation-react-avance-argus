# Fiche - Configurer Vitest et React Testing Library

**En une phrase** : Vitest réutilise la configuration de Vite : on ajoute un bloc `test` dans `vite.config.ts` pour simuler un navigateur (jsdom) et on déclare un fichier de préparation qui branche les matchers du DOM et nettoie entre les tests.

## Définitions

- **Environnement `jsdom`** : simulation d'un navigateur dans Node, nécessaire pour rendre des composants.
- **`setupFiles`** : fichiers exécutés **avant chaque fichier de test**.
- **`@testing-library/jest-dom`** : matchers pour le DOM (`toBeInTheDocument`, `toBeDisabled`, `toHaveFocus`, `toHaveValue`).
- **`cleanup`** : démonte les composants rendus entre deux tests.

## La configuration

```ts
// vite.config.ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",                 // simule un navigateur dans Node
    setupFiles: ["./src/test/setup.ts"],  // exécuté avant chaque fichier de test
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
```

```ts
// src/test/setup.ts
import "@testing-library/jest-dom/vitest";   // matchers du DOM
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();   // démonte les composants rendus entre deux tests
});
```

## Les trois détails qui font échouer une configuration

1. **`defineConfig` doit venir de `"vitest/config"`**, pas de `"vite"` : seul celui-ci connaît la clé `test` (sinon TypeScript refuse le bloc).
2. **Sans `setup.ts`**, les matchers comme `toBeInTheDocument` n'existent pas ("Invalid Chai property").
3. **Sans `cleanup`**, les composants des tests précédents restent dans le document et les requêtes trouvent **plusieurs éléments** ("Found multiple elements").

## Le piège classique

Oublier `environment: "jsdom"` : le test échoue avec `document is not defined`, car Node n'a pas de DOM. Autre oubli : ne pas inclure le dossier des tests dans `include`, ce qui donne "No test files found". À l'inverse, sans `include` limité à `src/`, Vitest essaie aussi de lancer les tests Playwright du dossier `e2e/` et échoue sur leurs imports.

## Questions fréquentes

**Pourquoi pas `happy-dom` ?** C'est une alternative plus rapide mais moins complète. `jsdom` est le choix le plus compatible.

**Où placer les tests ?** À côté du code (`HintForm.test.tsx`), c'est la convention de cette formation.

## À retenir

- Bloc `test` dans `vite.config.ts`, avec `defineConfig` importé de `"vitest/config"`
- `environment: "jsdom"` pour le DOM, `setupFiles` pour les matchers et le nettoyage
- Sans `cleanup`, des éléments s'accumulent entre les tests
- Sans `jest-dom`, les matchers du DOM n'existent pas
