# Fiche - Conventions de code React

**En une phrase** : une convention vaut par sa raison d'être ; elle rend le code prévisible pour celui qui le lit, et la meilleure est celle qu'un outil vérifie à la place du relecteur.

Cette fiche ouvre une série : organisation (73), conception de composants (74), state et effets (75), TypeScript (76), robustesse et outillage (77).

## Nommer

| Élément | Convention | Raison |
|---|---|---|
| Composant | `PascalCase`, un par fichier, fichier du même nom (`RoomCard.tsx`) | React distingue un composant d'une balise HTML par la majuscule |
| Hook | `useQuelqueChose`, dans un fichier `useQuelqueChose.ts` | la règle des hooks ne s'applique qu'aux noms en `use` |
| Prop de rappel | `onSelect`, `onSubmit` : « quand… » | le parent décide quoi faire |
| Gestionnaire local | `handleSelect`, `handleSubmit` : « ce que je fais » | on lit qui décide quoi |
| Booléen | `isSelected`, `hasError`, `canSubmit` | se lit comme une question |
| Valeur dérivée | un nom, pas une action : `progress`, pas `computeProgress` | c'est une valeur, pas une fonction |
| Constante de module | `MAX_HINT_LENGTH`, `VIEW_LABELS` | visible d'un coup d'œil qu'elle ne change pas |

## Exporter et importer

- **Export nommé** par défaut : renommer le composant renomme ses imports. Exception : les modules chargés par `lazy`, qui attend un export par défaut.
- `import type { Room } from "../types"` pour les types : effacé à la compilation, et obligatoire avec `verbatimModuleSyntax` (activé dans Argus).
- Un alias de chemin (`@/api/rooms`) plutôt que `../../../api/rooms` quand l'arborescence s'approfondit.

## Ordonner l'intérieur d'un composant

Toujours le même ordre, pour qu'on trouve chaque chose au même endroit :

1. hooks de contexte et de données (`useTranslation`, `useRoomQuery`) ;
2. state local (`useState`, `useReducer`), refs ;
3. valeurs dérivées (calculées pendant le rendu, `useMemo` si coûteux) ;
4. gestionnaires (`handleX`) ;
5. effets (`useEffect`), en dernier : ce sont les plus rares ;
6. retours anticipés (`if (!room) return …`), puis le JSX.

Les retours anticipés viennent **après** tous les hooks : un hook ne peut pas être appelé conditionnellement.

## Ce qu'un outil vérifie

| Règle | Outil |
|---|---|
| Hooks au premier niveau, dans un composant ou un hook | `react/rules-of-hooks` (déjà actif dans Argus) |
| Dépendances d'effets complètes | `react/exhaustive-deps` |
| Pas de `any` | `typescript/no-explicit-any` |
| Un fichier de composant n'exporte que des composants (sinon le rafraîchissement à chaud recharge la page) | `react/only-export-components` (déjà actif) |
| Élément cliquable accessible | plugin `jsx-a11y` |
| Format du code | un formateur (Prettier, ou celui de votre éditeur), jamais la relecture |

Sur le composant de la page « Conventions pas à pas », ces règles relèvent 10 erreurs et couvrent quatre des six écarts.

## À retenir

- Noms : `PascalCase`, `useX`, `onX` dehors, `handleX` dedans, `isX` pour un booléen
- Exports nommés, `import type`, alias de chemin
- Le même ordre dans chaque composant, les effets en dernier
- Ce qu'un outil peut vérifier, on le confie à l'outil
