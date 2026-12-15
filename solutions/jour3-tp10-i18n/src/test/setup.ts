import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
// Les composants appellent useTranslation : les tests chargent la même configuration que l'application.
import "../i18n";

// Démonte les composants rendus entre deux tests.
afterEach(() => {
  cleanup();
});
