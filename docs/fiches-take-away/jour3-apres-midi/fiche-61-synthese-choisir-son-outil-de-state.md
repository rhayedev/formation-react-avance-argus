# Fiche de synthèse - Choisir son outil de state

**En une phrase** : on classe d'abord la donnée (client ou serveur, locale ou partagée, fréquente ou rare), et cette classification désigne l'outil.

## L'arbre de décision

1. **Vient-elle d'une API ou d'une base de données ?**
   Oui : **state serveur**, donc TanStack Query (fiches 50 à 60). On ne la recopie ni dans un `useState`, ni dans un Context, ni dans un store.
2. **Peut-on la calculer à partir d'autres données ?**
   Oui : **valeur dérivée**, calculée pendant le rendu (fiche 16).
3. **Qui l'utilise ?**
   - un seul composant : `useState` ou `useReducer` ;
   - deux composants proches : on remonte le state à l'ancêtre commun ;
   - de nombreux composants à des profondeurs variables : voir la suite.
4. **Change-t-elle souvent ?**
   - rarement (salle sélectionnée, thème, utilisateur) : **Context**, avec `value` stable (fiches 18, 19 et 36) ;
   - souvent, lue par beaucoup de composants éloignés : **state manager avec sélecteurs** (Zustand, Jotai, Redux Toolkit).
5. **Est-ce une référence DOM, un id de timer, un drapeau interne ?**
   Oui : `useRef` (fiche 20).

## Tableau récapitulatif

| Donnée Argus | Nature | Outil |
|---|---|---|
| Liste des salles, énigmes, indices envoyés | serveur | TanStack Query |
| Progression d'une salle | dérivée | calcul pendant le rendu |
| Texte d'un indice en cours de saisie | client, local | `useState` |
| Onglet actif | client, local | `useState` |
| Salle sélectionnée (partagée) | client, partagée, rare | Context |
| Flux de relevés capteurs très fréquent, lu par beaucoup de composants | client, partagé, fréquent | state manager avec sélecteurs |
| Champ à focaliser, fin du fil d'événements | DOM | `useRef` |

## Les combinaisons saines

- TanStack Query **+** Context ou `useState` : le cas le plus courant.
- TanStack Query **+** state manager : quand l'état d'interface devient riche et partagé.
- Un store **qui contient des données de l'API** : à éviter (deux sources de vérité).

## Les anti-patterns à repérer

| Anti-pattern | Pourquoi c'est un problème |
|---|---|
| Données d'API dans Zustand ou Redux "pour simplifier" | on reconstruit cache, revalidation, déduplication à la main |
| `useEffect` qui recopie une requête dans un `useState` | deux sources de vérité, rendu en trop |
| Context unique pour tout | tous les consommateurs se re-rendent (fiche 19) |
| State manager pour une donnée locale | complexité sans portée |
| Prop drilling sur 5 niveaux | candidat au Context ou à la composition (fiche 17) |

## À retenir

- Serveur : TanStack Query. Dérivé : calculé. Local : `useState`. Rare et partagé : Context. Fréquent et partagé : store avec sélecteurs
- Une donnée a **une seule** source de vérité
- Le plus simple qui fonctionne, puis on monte d'un niveau si cela fait mal
