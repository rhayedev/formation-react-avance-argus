// DEBRIEF TP7 : cet import ajoute les matchers (`toBeInTheDocument`, `toHaveFocus`...) et leurs
// types. Erreur "Invalid Chai property: toBeInTheDocument" : ce fichier manque dans `setupFiles`.
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Démonte les composants rendus entre deux tests.
// DEBRIEF TP7 : RTL ne nettoie tout seul que si `afterEach` est global. Vitest n'expose pas de
// globals par défaut, on appelle donc `cleanup` nous-mêmes. Sans lui, les tests se contaminent.
afterEach(() => {
  cleanup();
});
