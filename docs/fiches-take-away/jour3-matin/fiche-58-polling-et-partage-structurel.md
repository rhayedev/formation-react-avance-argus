# Fiche - Rafraîchir automatiquement : le polling et le partage structurel

**En une phrase** : `refetchInterval` relance une requête à intervalle régulier pour suivre une donnée qui évolue seule, et grâce au **partage structurel** TanStack Query garde la même référence pour les parties inchangées de la réponse, ce qui fait fonctionner `React.memo`.

## Définitions

- **Polling** : interroger le serveur à intervalle régulier.
- **`refetchInterval`** : option de `useQuery` qui déclenche le polling.
- **Partage structurel** : quand la réponse reçue contient des parties identiques à celles en cache, TanStack Query **conserve la même référence** pour ces parties.

## Les revalidations par défaut

Sans option, TanStack Query revalide une donnée périmée :

- au **remontage** d'un composant ;
- au **retour du focus** sur la fenêtre ;
- à la **reconnexion réseau**.

Pour une donnée qui évolue sans action de l'utilisateur (les événements capteurs d'Argus), cela ne suffit pas.

## Le polling

```tsx
useQuery({
  queryKey: ["rooms"],
  queryFn: fetchRooms,
  refetchInterval: 3000,   // toutes les 3 secondes
});
```

Dans Argus, cette option **remplace le simulateur de capteurs du jour 2** : l'API reçoit les événements et le client l'interroge toutes les 3 secondes.

## Le partage structurel : le lien avec le jour 2

À chaque cycle, toute la liste est rechargée. Mais les salles dont le contenu n'a pas changé gardent **la même référence d'objet** qu'au cycle précédent. Un `RoomCard` enveloppé de `React.memo` (fiche 32) voit donc des props `===` pour ces salles et **saute son rendu** : seules les salles réellement modifiées sont re-rendues.

Mesure sur Argus pendant 13 secondes avec 5 salles : **11 à 12 rendus de carte au total avec `React.memo`**, contre **20 sans**.

Ce résultat vient de la **combinaison** : le partage structurel fournit des références stables, `React.memo` en profite.

## Le piège classique

- **Casser le partage structurel** en transformant la réponse dans `queryFn` ou dans `select` avec de nouveaux objets à chaque appel (`rooms.map((r) => ({ ...r }))`) : toutes les références changent, `React.memo` ne sert plus.
- **Utiliser `isFetching` pour bloquer l'écran** avec du polling (fiche 53).
- **Intervalle trop court** pour le serveur : 3 secondes conviennent à un débit modeste.
- **Une erreur de polling qui efface l'écran** : voir la fiche 60.

## Limites

Le polling convient à un débit modeste. Pour du **temps réel strict**, on utilise des WebSockets ou des Server-Sent Events, hors du périmètre de la formation.

## Questions fréquentes

**Le polling continue-t-il quand l'onglet est caché ?** Par défaut TanStack Query suspend le polling quand la fenêtre n'a pas le focus (`refetchIntervalInBackground: false`).

**Peut-on le désactiver temporairement ?** Oui : `refetchInterval` accepte une fonction qui renvoie `false` pour s'arrêter.

## À retenir

- `refetchInterval` : relance la requête à intervalle régulier
- Partage structurel : les parties inchangées gardent leur référence
- Combiné à `React.memo`, seules les salles modifiées se re-rendent (11 à 12 rendus contre 20)
- Ne pas recréer les objets de la réponse
