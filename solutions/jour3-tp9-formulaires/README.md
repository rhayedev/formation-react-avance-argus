# Argus : corrigé du TP9, formulaires (formateur)

À partir du starter du créneau. Fichiers de la solution :

- `src/forms/hintSchema.ts` : schéma zod, règle croisée, types d'entrée et de sortie, `formatHint`
- `src/components/HintForm.tsx` : react-hook-form + `zodResolver`, erreur serveur, compteur isolé avec `useWatch`
- `src/components/HintFormTanstack.tsx` : le même formulaire avec TanStack Form et le même schéma (l'autre option du TP9)
- `src/components/RoomDetail.tsx` : `mutateAsync` au lieu de `mutate` ; il importe la version react-hook-form. Pour essayer l'autre dans l'application : `import { HintFormTanstack as HintForm } from "./HintFormTanstack";`
- `src/components/HintForm.test.tsx` (7 tests), `HintFormTanstack.test.tsx` (4 tests) : 16 tests au total avec le reste du projet

Bundle principal en production : 358 kB (111 kB gzip) avec react-hook-form, 378 kB (112 kB gzip) avec TanStack Form.

`npm run test:run`, `npm run type-check`, `npm run lint`, `npm run build` : verts.
