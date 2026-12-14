# Fiche - Les refs dans React 19 : `ref` en prop et cleanup de callback

**En une phrase** : depuis React 19, `ref` est une prop ordinaire des composants fonction (plus besoin de `forwardRef`), et un callback de ref peut retourner une fonction de nettoyage.

*Ces deux changements ne sont pas utilisés dans les TP du jour 1, mais ils reviennent dans le code existant et la documentation.*

## Définitions

- **`forwardRef`** : ancienne enveloppe qui servait à transmettre une `ref` d'un composant à un élément interne. Toujours fonctionnelle, mais annoncée comme vouée à une dépréciation.
- **Callback de ref** : au lieu d'un objet `useRef`, on passe une fonction à l'attribut `ref`. Elle reçoit le nœud DOM.
- **Cleanup de ref** : fonction retournée par le callback de ref, appelée quand l'élément est retiré.

## Nouveauté 1 : `ref` est une prop comme une autre

```tsx
// React 19
function TextField({ ref, label }: { ref?: React.Ref<HTMLInputElement>; label: string }) {
  return (
    <label>
      {label}
      <input ref={ref} />
    </label>
  );
}

// utilisation
const inputRef = useRef<HTMLInputElement>(null);
<TextField ref={inputRef} label="Indice" />
```

Avant React 19, il fallait envelopper le composant dans `forwardRef` :

```tsx
const TextField = forwardRef<HTMLInputElement, { label: string }>(function TextField({ label }, ref) {
  return <label>{label}<input ref={ref} /></label>;
});
```

`forwardRef` continue de marcher : du code existant qui l'utilise n'est pas à réécrire en urgence, mais le code neuf utilise la prop `ref`.

## Nouveauté 2 : cleanup dans un callback de ref

```tsx
<input
  ref={(node) => {
    console.log("ref attachée", node);
    return () => console.log("ref détachée", node);
  }}
/>
```

Même principe que le cleanup de `useEffect` : la fonction retournée est appelée quand l'élément est démonté (ou que le callback change).

Avant React 19, React appelait le callback avec `null` au démontage pour signaler le nettoyage. Si vous retournez une fonction de cleanup, ce comportement disparaît au profit du cleanup explicite.

## Le piège classique

**Retourner autre chose qu'une fonction depuis un callback de ref**, par exemple avec une flèche abrégée : `ref={(node) => (el = node)}` retourne la valeur assignée. TypeScript signale désormais cette erreur : écrivez le corps entre accolades (`ref={(node) => { el = node; }}`).

## Questions fréquentes

**Quand utiliser un callback de ref plutôt que `useRef` ?** Quand il faut réagir à l'**apparition ou à la disparition** du nœud (observer, mesure, enregistrement dans un registre).

**`useImperativeHandle` ?** Il existe toujours pour exposer une API restreinte (`focus`, `reset`) plutôt que le nœud complet.

## À retenir

- React 19 : `ref` se reçoit comme une prop, `forwardRef` devient inutile pour le code neuf
- `forwardRef` reste valide dans le code existant
- Un callback de ref peut retourner une fonction de nettoyage
- Abréger la flèche d'un callback de ref peut retourner une valeur par erreur
