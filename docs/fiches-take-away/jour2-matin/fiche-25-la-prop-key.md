# Fiche - La prop `key` dans les listes

**En une phrase** : la `key` permet à React d'apparier chaque élément d'une liste avec le même élément au rendu précédent, par identité plutôt que par position ; elle doit être stable, unique parmi ses frères, et ne jamais être l'index quand l'ordre peut changer.

## Définitions

- **`key`** : prop spéciale, lue par React et non transmise au composant. Elle identifie l'élément parmi ses frères.
- **Identité stable** : la clé d'un même élément métier reste la même d'un rendu à l'autre (l'identifiant de la salle).

## Exemple correct

```tsx
function RoomList({ rooms }: { rooms: Room[] }) {
  return (
    <div>
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} />
      ))}
    </div>
  );
}
```

## Ce qui se passe sans clé stable

Si une salle est insérée **en tête** de liste, avec une comparaison par position, chaque `RoomCard` "glisse" d'un rang : React croit que le contenu de chacun a changé, alors que seule la position a bougé. Conséquences :

- **re-rendu** de tous les `RoomCard` ;
- **perte de l'état local** (un champ de saisie en cours d'édition, un panneau ouvert) car l'instance est réutilisée pour une autre donnée ;
- animations qui repartent de zéro.

Avec `key={room.id}`, React reconnaît chaque carte et ne crée que la nouvelle ; les autres sont déplacées telles quelles.

## Le piège classique : `key={index}`

```tsx
{rooms.map((room, index) => <RoomCard key={index} room={room} />)}  // à éviter
```

L'index est la **position**, donc `key={index}` revient exactement au même problème que l'absence de clé dès que l'ordre de la liste peut changer (insertion, suppression, tri). Il n'est acceptable que pour une liste **statique** qui ne sera jamais réordonnée ni filtrée.

Autres erreurs fréquentes :

- **Clé instable** : `key={Math.random()}` ou `crypto.randomUUID()` dans le rendu. La clé change à chaque rendu, donc tous les éléments sont détruits et recréés.
- **Clés dupliquées** parmi les frères : React avertit en console et le comportement devient imprévisible.
- **Clé placée au mauvais niveau** : elle doit être sur l'élément retourné directement par le `.map`, pas sur un enfant interne.

## Astuce : réinitialiser un composant

Changer volontairement la `key` d'un composant force React à le **détruire et le recréer** : `<HintForm key={selectedRoomId} />` repart d'un formulaire vide quand on change de salle. C'est une technique propre pour remettre un état local à zéro.

## Questions fréquentes

**Où trouver une clé si les données n'ont pas d'identifiant ?** Générez-le **à la création** de la donnée (pas au rendu) et stockez-le avec elle.

**La `key` est-elle disponible dans les props ?** Non : si le composant a besoin de cet identifiant, passez-le aussi sous un autre nom (`id={room.id}`).

## À retenir

- Une `key` stable et unique par frère permet l'appariement par identité
- Jamais l'index quand la liste peut changer d'ordre, jamais de valeur aléatoire
- Mauvaise clé : rendus inutiles, perte d'état local
- Changer la `key` d'un composant le réinitialise
