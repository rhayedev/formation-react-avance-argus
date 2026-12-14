import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

// TP5 palier 3 : React Compiler activé (mémoïsation automatique à la compilation).
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
