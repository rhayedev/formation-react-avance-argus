// DEBRIEF TP7 : `defineConfig` vient de 'vitest/config', pas de 'vite'. Sinon TypeScript ne connaît
// pas la clé `test`.
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // DEBRIEF TP5 : compiler désactivé, c'est l'état de la fin du palier 2. Avec le compiler, les
  // `useMemo` et `useCallback` de ce projet deviennent inutiles, mais pas le `memo` de RoomCard.
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // DEBRIEF TP7 : sans `include`, Vitest ramasse aussi e2e/*.spec.ts, écrits pour Playwright,
    // et échoue.
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
