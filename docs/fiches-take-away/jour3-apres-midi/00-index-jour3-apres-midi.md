# Fiches take away - Jour 3, après-midi

**Formation React Avancé (TypeScript)** : synthèse, créneau modulable, finalisation du fil rouge et bilan.

La numérotation continue celle du matin.

## Synthèses

| Fiche | Pour retrouver |
|---|---|
| [61 - Choisir son outil de state](fiche-61-synthese-choisir-son-outil-de-state.md) | l'arbre de décision, anti-patterns |
| [62 - Grille de relecture du code React](fiche-62-grille-de-code-review.md) | les cinq questions, la formule d'une bonne remarque |

## Créneau à la carte (13h30 à 15h15)

Sujets choisis par le groupe : formulaires, internationalisation, IA appliquée à React, conventions.

### Formulaires (TP9)

| Fiche | Pour retrouver |
|---|---|
| [63 - react-hook-form](fiche-63-react-hook-form.md) | `register`, `handleSubmit`, `formState`, `useWatch` |
| [64 - zod : les règles dans un schéma](fiche-64-zod-et-schema-de-formulaire.md) | `refine` et `path`, `z.input` / `z.output` |
| [65 - Un formulaire qui attend le serveur](fiche-65-formulaire-et-serveur.md) | `mutateAsync`, `isSubmitting`, `setError("root.server")`, accessibilité |
| [66 - TanStack Form ou react-hook-form ?](fiche-66-tanstack-form-ou-react-hook-form.md) | comparaison, valeurs brutes ou transformées |

### Internationalisation (TP10)

| Fiche | Pour retrouver |
|---|---|
| [67 - Mettre en place react-i18next](fiche-67-mettre-en-place-react-i18next.md) | configuration, `useTranslation`, clés typées |
| [68 - Pluriels, dates et nombres avec Intl](fiche-68-pluriels-dates-nombres-intl.md) | `_one` / `_other`, 0 en français, `Intl.DateTimeFormat` |
| [69 - Les pièges de l'i18n](fiche-69-pieges-de-l-i18n.md) | concaténation, données, tests |

### IA appliquée à React (TP11)

| Fiche | Pour retrouver |
|---|---|
| [70 - Travailler avec un assistant de code](fiche-70-travailler-avec-un-assistant-de-code.md) | les trois réflexes, CLAUDE.md |
| [71 - Juger le code produit par une IA](fiche-71-juger-le-code-produit-par-une-ia.md) | suggéré ou imposé, relecture, pannes et mutants |

### Conventions et bonnes pratiques

| Fiche | Pour retrouver |
|---|---|
| [72 - Conventions de code React](fiche-72-conventions-de-code-react.md) | nommage, exports, ordre dans un composant, ce qu'un outil vérifie |
| [73 - Organiser un projet React](fiche-73-organiser-un-projet-react.md) | par fonctionnalité, colocation, couches, barrel files |
| [74 - Concevoir des composants](fiche-74-concevoir-des-composants.md) | composition, `ComponentProps`, `ref` en React 19, composant imbriqué |
| [75 - State et effets : les bonnes pratiques](fiche-75-state-et-effets-bonnes-pratiques.md) | où vit chaque donnée, unions discriminées, `key` pour réinitialiser |
| [76 - TypeScript pour React](fiche-76-typescript-pour-react.md) | props, unions, composants génériques, `satisfies`, pas d'`enum` |
| [77 - Robustesse](fiche-77-robustesse-erreurs-a11y-securite-outillage.md) | erreurs, accessibilité, sécurité (`VITE_` est public), outillage |
| [78 - Quel hook pour quel besoin ?](fiche-78-quel-hook-pour-quel-besoin.md) | l'ordre des questions, le tableau des hooks, `useEffect` ou `useMemo`, `useMemo` ou `useCallback`, `useRef` ou `useState` |

### Défis experts (après-midi refondu)

| Fiche | Pour retrouver |
|---|---|
| [79 - Un tableau de champs](fiche-79-tableau-de-champs.md) | `superRefine` et `path: [i, champ]`, `useFieldArray`, `mode="array"`, `valueAsNumber` |
| [80 - Langue à la demande, dates relatives](fiche-80-langue-a-la-demande-et-dates-relatives.md) | `import()` dynamique, `addResourceBundle`, `Intl.RelativeTimeFormat` |
| [81 - Prouver un choix de hook par un test](fiche-81-prouver-un-choix-de-hook-par-un-test.md) | `Profiler`, `rerender`, `vi.mock(…, { spy: true })` |
| [82 - Évaluer un relecteur IA](fiche-82-evaluer-un-relecteur-ia.md) | vérité terrain, rappel et précision, sous-agent, hook Stop, `deny` |

## Où ça sert

| Moment | Fiches utiles |
|---|---|
| Défis experts de l'après-midi | 79 à 82, avec 63 à 71 et 78 |
| Relire du code React (en équipe ou avec une IA) | 62, 72 à 78, 82 |
