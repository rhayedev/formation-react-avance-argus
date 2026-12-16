import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Lance uniquement les tests des défis experts (src/expert), en mode surveillance.
// Une seule exécution : npm run test:defis -- --run
// Un seul défi : npm run test:defis -- forms
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/expert/**/*.test.{ts,tsx}"],
  },
});
