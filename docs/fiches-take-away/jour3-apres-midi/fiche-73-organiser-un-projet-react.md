# Fiche - Organiser un projet React

**En une phrase** : on range le code par **fonctionnalité** plutôt que par type de fichier, on garde ensemble ce qui change ensemble, et on limite ce que chaque dossier expose au reste de l'application.

## Par type ou par fonctionnalité

```text
Par type (Argus aujourd'hui)        Par fonctionnalité (quand le projet grandit)
src/                                src/
  components/  (20 fichiers)          features/
  hooks/                                rooms/
  api/                                    api.ts          queryOptions, mutations
  views/                                  RoomCard.tsx
                                          RoomDetail.tsx
                                          useCountdown.ts
                                          RoomCard.test.tsx
                                        hints/
                                          HintForm.tsx
                                          hintSchema.ts
                                      shared/              boutons, mise en page, utilitaires réellement partagés
```

Le rangement par type convient à un petit projet comme Argus. Au-delà de quelques dizaines de composants, il oblige à ouvrir quatre dossiers pour une seule modification. Par fonctionnalité, une modification reste dans un dossier, et supprimer une fonctionnalité revient à supprimer un dossier.

## Colocation

- Le test à côté du fichier testé (`RoomCard.test.tsx`).
- Le style à côté du composant s'il n'est utilisé que par lui.
- Un hook utilisé par un seul composant reste dans le même dossier, voire dans le même fichier.
- On ne « remonte » dans `shared/` qu'au deuxième usage réel, pas par anticipation.

## Les couches d'une fonctionnalité

| Couche | Contient | Ne contient pas |
|---|---|---|
| `api.ts` | `queryOptions`, `useQuery`, `useMutation`, `fetch` | du JSX |
| hooks | la logique réutilisable (`useCountdown`) | des appels réseau directs |
| composants | l'affichage et les événements | `fetch`, la logique métier lourde |
| `lib/` ou fonctions pures | calculs testables sans React (`estimateCompletion`, `formatHint`) | des hooks |

Une fonction pure s'extrait et se teste sans rendu : c'est la partie la plus fiable d'une application.

## Le piège classique

**Les fichiers `index.ts` qui réexportent tout un dossier** (« barrel files ») : pratiques à l'import, mais ils créent facilement des imports circulaires, font charger tout le dossier en développement pour un seul composant, et brouillent ce qui est public. Préférez des imports directs, ou un index court qui n'expose que l'API publique de la fonctionnalité.

**Le dossier `utils/` fourre-tout** : chaque fonction y va « en attendant ». Un utilitaire appartient à la fonctionnalité qui l'utilise, jusqu'à preuve du contraire.

## À retenir

- Ranger par fonctionnalité dès que le projet grandit
- Garder ensemble ce qui change ensemble : test, style, hook local
- Séparer appels réseau, logique pure et affichage
- Méfiance envers les barrel files et le dossier `utils/` fourre-tout
