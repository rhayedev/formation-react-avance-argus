# Argus : corrigé du TP10, internationalisation (formateur)

À partir du starter du créneau. Fichiers de la solution :

- `src/i18n/fr.ts` (référence), `src/i18n/en.ts` (`satisfies Translation`), `src/i18n/index.ts` (configuration), `src/i18n/i18next.d.ts` (clés typées)
- `src/components/LanguageSwitcher.tsx` ; textes traduits dans `App`, `Console`, `RoomCard`, `RoomDetail`, `PuzzleList`, `EventFeed`, `HintForm`
- `src/test/setup.ts` charge la configuration ; `src/i18n/i18n.test.tsx` : pluriels, bascule de langue, clés identiques

`npm run test:run` (11 tests), `npm run type-check`, `npm run lint`, `npm run build` : verts.
