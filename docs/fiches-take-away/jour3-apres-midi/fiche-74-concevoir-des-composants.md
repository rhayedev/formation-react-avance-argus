# Fiche - Concevoir des composants

**En une phrase** : un bon composant a une API petite et prévisible ; on préfère la composition (passer des enfants) à la configuration (empiler des props booléennes), et on ne définit jamais un composant à l'intérieur d'un autre.

## Composer plutôt que configurer

```tsx
// Configuration : chaque besoin ajoute un booléen, les combinaisons explosent
<Panel title="Énigmes" showHeader collapsible showFooter footerText="3 restantes" />

// Composition : le parent décide du contenu
<Panel>
  <Panel.Header>Énigmes</Panel.Header>
  <PuzzleList puzzles={room.puzzles} onSolve={handleSolve} />
  <Panel.Footer>3 restantes</Panel.Footer>
</Panel>
```

`children` (ou des props qui reçoivent du JSX, comme `header`) évite aussi le prop drilling : le parent passe directement le composant qui a besoin de la donnée, sans la faire transiter par les intermédiaires.

## Une API qui ressemble à du HTML

```tsx
interface HintButtonProps extends ComponentProps<"button"> {
  tone?: "nudge" | "direct";
}

export function HintButton({ tone = "nudge", className, ...rest }: HintButtonProps) {
  return <button type="button" className={`hint-button hint-button--${tone} ${className ?? ""}`} {...rest} />;
}
```

`ComponentProps<"button">` donne gratuitement `disabled`, `onClick`, `aria-*` et, depuis React 19, `ref` : plus besoin de `forwardRef`.

## Contrôlé et non contrôlé

Un composant de saisie suit la convention des éléments natifs : `value` + `onChange` pour le mode contrôlé, `defaultValue` pour le mode non contrôlé. Ne mélangez pas les deux dans un même composant sans le documenter.

## Le piège classique

**Définir un composant dans un autre** :

```tsx
function RoomPanel() {
  function Header() { /* … */ }   // nouveau type de composant à CHAQUE rendu de RoomPanel
  return <Header />;
}
```

À chaque rendu du parent, `Header` est un nouveau type : React démonte l'ancien et monte le nouveau. Son state est perdu et ses effets rejoués. Vérifié par un test : un compteur interne repasse à 0 dès que le parent re-rend. Déclarez toujours les composants au premier niveau du module.

## Questions fréquentes

**Combien de props, au maximum ?** Pas de chiffre magique, mais au-delà de cinq ou six, ou dès que deux booléens ne peuvent pas être vrais en même temps, c'est le signe qu'il faut composer ou utiliser une union (`variant: "compact" | "detailed"`).

**Un composant de 300 lignes ?** Découpez quand une partie a sa propre raison de changer (un sous-formulaire, une liste), pas pour atteindre une taille.

## À retenir

- Composer avec `children` plutôt qu'empiler des booléens
- Étendre `ComponentProps<"element">` pour une API familière ; `ref` est une prop en React 19
- `value`/`onChange` ou `defaultValue`, comme le HTML
- Jamais de composant défini dans un autre
