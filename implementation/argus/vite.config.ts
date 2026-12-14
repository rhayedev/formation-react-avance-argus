import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Le React Compiler est volontairement DÉSACTIVÉ pour le TP5 (voir la fiche de cours
  // jour 2, §2.2). Les dépendances nécessaires (babel-plugin-react-compiler,
  // @rolldown/plugin-babel) sont déjà installées : la fiche de TP indique comment
  // l'activer à la fin du TP5.
  plugins: [react()],
})
