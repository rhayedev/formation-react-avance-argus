# Commandes
- Installer : `npm ci`
- Tests unitaires : `npm run test:run` ; un seul fichier : `npx vitest run src/components/HintForm.test.tsx`
- Types : `npm run type-check` ; lint : `npm run lint`
- E2E : `npm run e2e -- --workers=1` (les tests du TP8 remettent à zéro le serveur mock partagé : en parallèle, ils échouent)

# Conventions
- Données serveur : TanStack Query, via les `queryOptions` de `src/api/rooms.ts`. Jamais de `fetch` dans un composant.
- Tests : interroger par rôle ou par label (`getByRole`), jamais par classe CSS.
- Formulaires : react-hook-form et un schéma zod dans `src/forms/`.

# Pièges
- Les `console.count` des composants sont des témoins pédagogiques : ne pas les supprimer.
- Après un rafraîchissement raté, `isError` est vrai mais `data` reste disponible : tester `!room`, pas `isError`.
