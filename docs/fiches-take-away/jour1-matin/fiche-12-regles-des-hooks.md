# Fiche - Les règles des hooks (et leur raison)

**En une phrase** : on n'appelle un hook qu'au niveau supérieur d'un composant ou d'un autre hook, jamais dans une condition, une boucle ou une fonction imbriquée, parce que React identifie chaque hook par sa position d'appel.

## Les deux règles

1. **Ne jamais appeler un hook dans une condition, une boucle ou une fonction imbriquée.**
2. **N'appeler les hooks que depuis un composant ou un autre hook** (une fonction dont le nom commence par `use`).

## Pourquoi ? (modèle de la fiche précédente)

React retrouve chaque hook par son rang dans la liste. Si un hook est sauté à un rendu mais pas au suivant, tous les hooks qui le suivent se décalent.

```tsx
function Bad({ isAdmin }: { isAdmin: boolean }) {
  if (isAdmin) {
    const [panel, setPanel] = useState(false);   // case 0 seulement si isAdmin
  }
  const [name, setName] = useState("");         // case 0 ou case 1 selon le rendu
  // Au rendu où isAdmin passe de true à false, "name" lit la case de "panel".
}
```

Le résultat est un state mélangé, ou une erreur de React sur le nombre de hooks. Il n'y a pas de message évident : c'est pourquoi on a une règle de lint (`react-hooks/rules-of-hooks`) qui l'attrape avant l'exécution.

## Comment contourner proprement

Placez la **condition à l'intérieur** du hook, pas autour :

```tsx
function Good({ isAdmin }: { isAdmin: boolean }) {
  const [panel, setPanel] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    if (!isAdmin) return;      // la condition est dans l'effet
    // ...
  }, [isAdmin]);
}
```

Même chose pour un `return` anticipé : tous les hooks doivent être appelés **avant** un `return` conditionnel.

## L'exception documentée : `use()` (React 19)

Le nouveau hook `use()` (lecture d'une promesse ou d'un contexte) peut être appelé dans une condition ou une boucle. Ce n'est pas une entorse au modèle : il ne repose pas sur le même mécanisme d'ordre d'appel. C'est la **seule** exception, elle ne s'étend à aucun autre hook.

## Le piège classique

Placer un `return` anticipé (`if (!room) return null;`) **avant** un `useEffect` ou un `useMemo`. Au premier rendu sans `room`, ces hooks ne sont pas appelés ; au rendu suivant avec `room`, ils le sont : décalage. On met les hooks en haut, les `return` conditionnels après.

## Questions fréquentes

**Un hook dans un handler de clic ?** Non, c'est une fonction imbriquée. Si vous avez besoin d'un état, déclarez-le en haut du composant et modifiez-le depuis le handler.

**Un hook dans une boucle `.map` ?** Non. Extrayez un composant pour l'élément : chaque instance a alors sa propre liste de hooks.

## À retenir

- Hooks au niveau supérieur uniquement, depuis un composant ou un hook personnalisé
- La raison : React repère les hooks par leur ordre d'appel
- La condition va dans le hook, pas autour du hook
- Tous les hooks avant tout `return` conditionnel. Seule exception : `use()`
