import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { argusMockApi } from './server/mockApi.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), argusMockApi()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // Les défis experts ont leur propre commande : npm run test:defis
    exclude: ['src/expert/**', 'node_modules/**'],
  },
})
