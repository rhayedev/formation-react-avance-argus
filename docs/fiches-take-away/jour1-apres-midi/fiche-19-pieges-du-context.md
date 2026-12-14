# Fiche - Les pièges du Context : rendus, découpage, valeur stable

**En une phrase** : tout composant qui lit un contexte se re-rend dès que sa `value` change, même s'il n'utilise qu'une partie de la valeur ; on limite les dégâts en découpant les contextes par fréquence de changement et en gardant la `value` stable.

## Définitions

- **Re-rendu des consommateurs** : quand la `value` d'un provider change (comparaison par référence), **tous** les composants qui appellent `useContext` sur ce contexte se re-rendent.
- **Fréquence de changement** : à quelle vitesse une donnée évolue (salle sélectionnée : rarement ; événements en temps réel : très souvent).
- **Valeur stable** : une `value` dont la référence ne change pas d'un rendu à l'autre tant que son contenu ne change pas logiquement.

## Piège 1 : le contexte fourre-tout

```tsx
// Un seul contexte pour tout : session, thème, son, capteurs, événements...
const value = { selectedRoomId, theme, soundOn, sensors, events };
```

Dès qu'une seule de ces informations change (un événement toutes les secondes), **tous** les consommateurs se re-rendent, y compris ceux qui ne lisent que `theme`.

**Parade : découper par fréquence de changement.**

```tsx
<GameSessionContext value={session}>   {/* change rarement */}
  <LiveEventsContext value={events}>   {/* change très souvent */}
    <Dashboard />
  </LiveEventsContext>
</GameSessionContext>
```

Un composant qui n'a besoin que de la salle sélectionnée ne s'abonne plus aux événements.

## Piège 2 : la `value` recréée à chaque rendu

```tsx
function GameSessionProvider({ children }: { children: React.ReactNode }) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  // objet recréé à CHAQUE rendu du provider : nouvelle référence
  const value = { selectedRoomId, selectRoom: setSelectedRoomId, theme: "dark" as const };

  return <GameSessionContext value={value}>{children}</GameSessionContext>;
}
```

À chaque rendu du provider (même sans changement de `selectedRoomId`, par exemple quand son parent se re-rend), `value` est un nouvel objet, donc **tous les consommateurs se re-rendent pour rien**. On stabilise avec `useMemo` (détaillé au jour 2) :

```tsx
const value = useMemo(
  () => ({ selectedRoomId, selectRoom: setSelectedRoomId, theme: "dark" as const }),
  [selectedRoomId]
);
```

`setSelectedRoomId` est de référence stable par construction : il n'a pas besoin d'être dans les dépendances ni d'être enveloppé dans `useCallback`.

## Piège 3 : un contexte à la place d'un état local

Un état utilisé par deux composants voisins se remonte au parent commun ; il n'a pas besoin d'un contexte. Réservez le Context aux données lues à **de nombreux endroits** et à des profondeurs variables.

## Le piège classique

Croire que `useContext` permet de "ne s'abonner qu'à un champ" : ce n'est pas le cas. React ne compare pas les champs, il compare la `value` entière. Si vous avez besoin de sélectionner une partie du state pour éviter des rendus, une bibliothèque comme Zustand le permet (jour 3, sélecteurs).

## Questions fréquentes

**`React.memo` sur un consommateur règle-t-il le problème ?** Non : `memo` protège contre les rendus venant des **props**, pas contre un changement de contexte lu avec `useContext`.

**Combien de contextes est-ce raisonnable ?** Quelques-uns, séparés par préoccupation. Si vous en empilez une dizaine, posez-vous la question d'une solution de state dédiée.

## À retenir

- Valeur de contexte qui change : tous les consommateurs se re-rendent
- On découpe les contextes par fréquence de changement
- On garde la `value` stable (`useMemo`) pour éviter des rendus inutiles
- `React.memo` ne protège pas d'un changement de contexte
