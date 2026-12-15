# Argus : corrigé du TP9, formulaires (formateur)

À partir du starter du créneau. Fichiers de la solution :

- `src/forms/hintSchema.ts` : schéma zod, règle croisée, types d'entrée et de sortie, `formatHint`
- `src/components/HintForm.tsx` : react-hook-form + `zodResolver`, erreur serveur, compteur isolé avec `useWatch`
- `src/components/RoomDetail.tsx` : `mutateAsync` au lieu de `mutate`
- `src/components/HintFormTanstack.tsx` : bonus, le même formulaire avec TanStack Form
- `src/components/HintForm.test.tsx`, `HintFormTanstack.test.tsx` : 9 tests (14 au total avec le reste du projet)

`npm run test:run`, `npm run type-check`, `npm run lint`, `npm run build` : verts.
