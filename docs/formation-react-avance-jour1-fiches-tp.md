# Formation React Avancé : Jour 1
## Fiches TP

Document remis aux stagiaires. Chaque TP indique un point de départ, une consigne, et des indices sous forme de renvoi vers la fiche de cours complet du jour 1 en cas de blocage. Le starter Argus est fourni au format TypeScript.

**Point de départ commun.** Tous les TP du jour 1 s'appuient sur le starter `argus-starter-jour1-tp1`. Il est fourni pour que tout le groupe reparte de la même base.

```bash
unzip argus-starter-jour1-tp1.zip && cd argus-starter-jour1-tp1
npm install
npm run dev
```

Le README du starter liste les défauts volontaires du projet. Particularité : `npm run type-check` (et donc `npm run build`) **échoue au départ**, c'est le sujet du TP1a.

---

## TP1a : Prise en main du starter et typage

**Durée indicative** : 45 min

### Point de départ

Le starter affiche 5 salles codées en dur. Cliquer sur une salle (par exemple *Le Tombeau Maudit*) affiche son détail : minuteur, énigmes, barre de progression, fil d'événements et formulaire d'indice. Arborescence :

```
src/
  types.ts              # types Room, Puzzle, GameEvent
  data/mockRooms.ts     # données de démo (5 salles)
  components/
    Dashboard.tsx       # liste des salles à gauche, détail à droite
    Sidebar.tsx         # enveloppe la liste des salles
    RoomList.tsx        # liste de cartes
    RoomCard.tsx        # carte d'une salle
    RoomDetail.tsx      # minuteur, énigmes, événements (à refactorer en TP1b)
    RoomHeader.tsx      # nom de la salle et temps restant
    ProgressBar.tsx
    PuzzleList.tsx
    EventFeed.tsx       # liste des événements et indices
    HintForm.tsx        # formulaire d'envoi d'indice
  App.tsx
```

`RoomHeader.tsx` et `HintForm.tsx` ne sont **pas typés** (props et événements sans type). `npm run type-check` signale 5 erreurs de type `any` implicite au départ.

### Consigne

1. Lancer le starter (`npm install && npm run dev`), explorer l'arborescence et le rendu dans le navigateur.
2. Dans `RoomHeader.tsx` : remplacer le typage lâche des props par une interface explicite.
3. Dans `HintForm.tsx` : typer les props, ainsi que le handler de soumission du formulaire et l'event de changement du champ de saisie.
4. Vérifier qu'aucun `any` implicite ne subsiste : `npm run type-check` ne doit remonter aucune erreur, et `npm run build` doit réussir.

### Résultat attendu

Les deux composants sont entièrement typés, sans régression visuelle ou fonctionnelle par rapport au starter de départ.

### En cas de blocage

- Convention `interface` vs `type`, typage des children et des props optionnelles → fiche de cours, §2.4
- Typage d'un event handler extrait du JSX → fiche de cours, §2.4 (paragraphe sur les événements DOM). Pour le `onSubmit` d'un formulaire, utiliser `React.SubmitEvent<HTMLFormElement>` (`React.FormEvent` est déprécié).

---

## TP1b : Extraction de hooks personnalisés

**Durée indicative** : 55 min

### Point de départ

`RoomDetail.tsx` contient, mélangés dans un seul composant : la logique du minuteur (un `useState` et un `useEffect` avec `setTimeout` géré à la main), la logique de progression des énigmes (deux states, `puzzles` et `solvedCount`, plus la fonction de résolution) et la liste des événements. Le composant fonctionne, mais toute cette logique est difficile à isoler, réutiliser ou tester.

### Consigne

1. Extraire la logique du minuteur dans un hook `useCountdown(initialSeconds, onExpire)`, qui retourne le nombre de secondes restantes.
2. Extraire la logique de progression des énigmes dans un hook `usePuzzles(initialPuzzles)`, qui retourne la liste des énigmes, une fonction pour en marquer une comme résolue, et le taux de progression. Se demander si `solvedCount` doit vraiment rester un state à part. La gestion des événements (indices envoyés) reste dans `RoomDetail`.
3. Réintégrer les deux hooks dans `RoomDetail.tsx` à la place de la logique inline.
4. Vérifier que le comportement (décompte du minuteur, résolution d'une énigme, barre de progression) est identique à avant le refactor.

### Résultat attendu

`RoomDetail.tsx` ne contient plus de logique de minuteur ou de progression écrite en dur : il consomme `useCountdown` et `usePuzzles`. Les deux hooks sont correctement typés.

### En cas de blocage

- Modèle mental des hooks (pourquoi extraire fonctionne) → fiche de cours, §3.1
- Structure d'un hook personnalisé, gestion du cleanup, closures fraîches → fiche de cours, §3.5

---

## TP2 : Contexte de session

**Durée indicative** : 1h00

### Point de départ

`selectedRoomId` et la fonction pour changer de salle sélectionnée sont actuellement passés en props à travers plusieurs niveaux de composants : `App`, `Dashboard`, `Sidebar`, `RoomList` puis `RoomCard`. `Sidebar` et `RoomList` n'en ont pas besoin eux-mêmes : c'est du prop drilling.

### Consigne

1. Créer un `GameSessionContext` typé, portant au minimum : la salle sélectionnée, une fonction pour la changer, et un thème ("dark" par défaut).
2. Créer le provider correspondant, et un hook `useGameSession` qui vérifie la présence du provider (erreur explicite si absent).
3. Remplacer le prop drilling existant par la consommation directe du contexte dans les composants qui en ont réellement besoin.
4. Vérifier qu'un composant profondément imbriqué peut lire/changer la salle sélectionnée sans que les composants intermédiaires reçoivent quoi que ce soit en props à ce sujet.

### Résultat attendu

Plus aucune prop liée à la session ne transite par un composant qui ne la consomme pas lui-même.

### En cas de blocage

- Le problème du prop drilling, `createContext`/`Provider`/`useContext` → fiche de cours, §4.1-4.2
- Découpage et bonnes pratiques de contexte → fiche de cours, §4.3

---

## TP3 : Références et accès DOM

**Durée indicative** : 55 min

### Point de départ

`EventFeed.tsx` affiche la liste des événements/indices d'une salle (celle du *Tombeau Maudit* contient déjà 12 événements et dépasse la hauteur de la zone), mais ne scrolle pas automatiquement vers le bas quand un nouvel événement arrive. Pour en provoquer un, envoyer un indice : il s'ajoute à la liste. `HintForm.tsx` ne prend pas le focus automatiquement : il est monté en même temps que le détail de la salle, donc le focus doit lui être donné dès son montage.

### Consigne

1. Dans `EventFeed.tsx` : ajouter une ref sur un élément sentinelle placé après le dernier événement, et déclencher un `scrollIntoView` à chaque nouvel événement reçu.
2. Dans `HintForm.tsx` : ajouter une ref sur le champ de saisie, et donner le focus à ce champ au montage du composant.

### Résultat attendu

Le flux d'événements reste toujours visible en bas de liste sans action de l'utilisateur ; le champ de saisie d'indice est prêt à recevoir du texte dès l'affichage du détail d'une salle, sans clic préalable.

### En cas de blocage

- `useRef` vs `useState`, accès au DOM → fiche de cours, §5.1-5.2
- Cas d'usage courants (scroll, focus) → fiche de cours, §5.3
