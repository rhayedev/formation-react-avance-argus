# Argus : solution jour 2 (formateur)

État du projet après les TP4 à TP7 : mémoïsation, code splitting, tests. À ne pas distribuer avant la fin du jour 2.

```bash
npm install
npx playwright install chromium   # une seule fois
npm run dev
```

- `npm run type-check`, `npm run lint` et `npm run build` passent.
- `npm run test:run` : 10 tests sur 4 fichiers (8 demandés par la fiche, 2 pour l'exercice supplémentaire `usePuzzles.test.ts`).
- `npm run e2e` : 3 tests (2 pour le TP6, 1 pour l'introduction à Playwright).

Le React Compiler est désactivé : c'est l'état de la fin du palier 2 du TP5, dont repart le jour 3.

Les points à montrer sont annotés `DEBRIEF TPx` dans le code. Le plan de passage est dans `DEBRIEF-JOUR2.md`.
