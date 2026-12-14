# Fiche - React.memo et composants purs

**En une phrase** : `React.memo` empêche un composant de se re-rendre quand ses props sont identiques (comparées une à une, par référence) à celles du rendu précédent ; il ne fonctionne correctement que sur un composant **pur**.

## Définitions

- **`React.memo(Composant)`** : enveloppe le composant. À chaque rendu du parent, React compare chaque prop à sa valeur précédente et **saute le rendu** si toutes sont identiques par référence.
- **Comparaison superficielle** : on compare les références, pas le contenu (fiche 02).
- **Composant pur** : son rendu ne dépend que de ses props, sans état externe caché ni mutation.

## Exemple

```tsx
const RoomCard = React.memo(function RoomCard({ room, onSelect }: RoomCardProps) {
  return (
    <div onClick={() => onSelect(room.id)}>
      {room.name} - {room.remainingSeconds}s
    </div>
  );
});
```

Sans `React.memo`, `RoomCard` se re-rend à chaque rendu du parent (fiche 26), même si `room` et `onSelect` n'ont pas changé. Avec, React saute son rendu si toutes les props sont `===` aux précédentes.

## La condition de réussite : des props stables

`memo` ne marche que si les props gardent la **même référence** quand rien n'a logiquement changé. Un objet, un tableau ou une fonction **recréé dans le corps du parent** est une nouvelle référence à chaque rendu : la comparaison échoue toujours et `memo` ne sert à rien (fiches 35 et 36).

## Composants purs et limites

`memo` n'est sûr que pour un composant dont le rendu ne dépend que de ses props. Un composant qui lit une valeur externe (variable globale, `Date.now()`, contexte non déclaré) peut **sauter un rendu nécessaire** et afficher une donnée obsolète.

## Quand `memo` n'apporte rien

- Le composant reçoit **de toute façon des props différentes** à chaque rendu (le cas le plus fréquent en pratique) : la comparaison a un coût, pour un résultat qui déclenche le rendu quand même.
- Le composant est très léger : le coût de comparaison dépasse celui du rendu.
- Le composant lit un **contexte** : `memo` ne protège **que** des changements de props, pas d'un changement de contexte (fiche 36).

## Le piège classique

Envelopper dans `memo` sans stabiliser les props qu'on lui passe, puis constater avec le Profiler que "The parent component rendered" persiste. `memo` est inutile tant que les fonctions et objets passés en props sont recréés à chaque rendu.

## Questions fréquentes

**`memo` avec une comparaison personnalisée ?** Un second argument `(prev, next) => boolean` est possible, mais il devient une source de bugs (props ignorées par erreur). À éviter sauf cas précis.

**`memo` et `children` ?** Un `children` en JSX est un nouvel objet à chaque rendu du parent : il casse `memo`. Préférez des props simples.

## À retenir

- `React.memo` saute le rendu si toutes les props sont `===` aux précédentes
- Il exige des props stables en référence
- Il ne protège pas d'un changement de contexte
- À mesurer avant d'ajouter : une comparaison a un coût
