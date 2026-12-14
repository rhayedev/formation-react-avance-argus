# Argus : starter jour 1 (point de départ TP1a à TP3)

Console de supervision pour un maître du jeu d'escape game. Ce projet est le **point de départ du jour 1** : il fonctionne, mais il contient volontairement des défauts que les TP corrigent.

## Installation

```bash
npm install
npm run dev
```

## Ce que vous allez trouver

- 5 salles codées en dur (`src/data/mockRooms.ts`). Cliquer sur une salle affiche son détail : minuteur, énigmes, barre de progression, fil d'événements, formulaire d'indice.
- `RoomHeader.tsx` et `HintForm.tsx` ne sont **pas typés** : `npm run type-check` échoue au départ, c'est voulu (TP1a).
- `RoomDetail.tsx` mélange minuteur, énigmes et événements dans un seul composant (TP1b).
- `selectedRoomId` traverse `App`, `Dashboard`, `Sidebar` et `RoomList` en props (TP2).
- Le fil d'événements ne défile pas et le champ d'indice n'a pas le focus (TP3).

## Scripts

`npm run dev`, `build`, `type-check`, `lint`, `preview`.

`npm run build` échoue tant que le TP1a n'est pas terminé (le type-check fait partie du build).
