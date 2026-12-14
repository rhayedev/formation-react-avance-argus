import { defineConfig } from "vitest/config";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

// TP5 palier 3 : React Compiler activé (mémoïsation automatique à la compilation).
// TP7 : bloc `test` pour Vitest (defineConfig vient de vitest/config, qui connaît cette clé).
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
