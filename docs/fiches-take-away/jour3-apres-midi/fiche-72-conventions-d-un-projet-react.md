# Fiche - Conventions d'un projet React

**En une phrase** : une convention vaut par sa raison d'être ; la meilleure est celle qu'un outil vérifie, la relecture humaine gardant les questions de conception.

## La grille

| Convention | Pourquoi | Vérifiable par un outil ? |
|---|---|---|
| Composant en PascalCase, un par fichier, du même nom ; hook préfixé `use` | lisibilité, et React distingue composants et balises HTML par la majuscule | oui, indirectement : `react/rules-of-hooks` refuse un hook dans une fonction en minuscules |
| Export nommé (sauf vues chargées par `lazy`) | renommer met à jour les imports | non |
| Props typées par une `interface`, pas de `any`, pas de `React.FC` | le contrat du composant est documenté et vérifié | oui : `typescript/no-explicit-any` |
| Pas de state dérivé : ce qui se calcule se calcule au rendu | un rendu de moins, une seule source de vérité | non, à relire |
| Pas d'effet pour réagir à un événement : le code va dans le gestionnaire | les effets servent à synchroniser avec l'extérieur | non, à relire |
| Dépendances d'effets complètes | pas de valeur périmée | oui : `react/exhaustive-deps` |
| Données serveur par la couche de requêtes (TanStack Query), jamais `fetch` dans un composant | cache, états, annulation | non : décision d'équipe, à écrire dans le CLAUDE.md |
| `handleX` dans le composant, `onX` dans les props | on lit qui décide quoi | non |
| State au plus près de son usage, contexte pour ce qui change rarement | moins de rendus (jour 2) | non |
| Un élément cliquable est un `<button>` ; chaque champ a un label | clavier, lecteurs d'écran, et `getByRole` dans les tests | oui : plugin `jsx-a11y` |
| Les tests interrogent par rôle ou par label | ils testent ce que voit l'utilisateur | en partie : `eslint-plugin-testing-library` interdit l'accès direct au DOM (`no-node-access`, `no-container`) |

## Configuration oxlint utilisée pour vérifier cette grille

```json
{
  "plugins": ["react", "typescript", "jsx-a11y"],
  "rules": {
    "react/rules-of-hooks": "error",
    "react/exhaustive-deps": "error",
    "typescript/no-explicit-any": "error",
    "jsx-a11y/click-events-have-key-events": "error",
    "jsx-a11y/no-static-element-interactions": "error"
  }
}
```

Sur le composant de démonstration de la page « Conventions pas à pas », cette configuration relève 10 erreurs et couvre quatre des six écarts.

## Pour la code review croisée

Trois écarts chez un autre stagiaire, chacun avec :

1. le fichier et la ligne ;
2. la correction proposée ;
3. la réponse à « un outil pourrait-il le vérifier ? ». Si oui, c'est une règle de lint ou un test à ajouter, plus une remarque à répéter.

Et toujours la formule de la fiche 62 : « J'ai vu X, donc Y, as-tu pensé à Z ? ».

## À retenir

- Une convention a une raison d'être, sinon ce n'est qu'une préférence
- Ce qu'un outil peut vérifier, on le confie à l'outil
- La relecture humaine garde la conception : state dérivé, effets, place des données
