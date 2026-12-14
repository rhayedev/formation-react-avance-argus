# Fiche - React fondamentaux : JSX, props et state

**En une phrase** : un composant est une fonction qui reçoit des props et retourne du JSX ; le state est la mémoire interne du composant, et chaque changement de state provoque un nouveau rendu.

## Définitions

- **Composant** : fonction dont le nom commence par une majuscule et qui retourne ce qu'il faut afficher.
- **JSX** : syntaxe qui ressemble à du HTML, mais compilée en appels de fonction. Ce n'est **pas** du HTML.
- **Props** : données passées du parent à l'enfant, en **lecture seule** côté enfant.
- **State** : données internes qui peuvent changer. Un changement de state déclenche un nouveau rendu du composant.
- **Rendu** : appel de la fonction composant pour calculer ce qu'on doit afficher. Un rendu n'est pas forcément une modification du DOM.

## JSX en pratique

```tsx
const element = <h1 className="title">Argus</h1>;
// équivaut à :
const element2 = React.createElement("h1", { className: "title" }, "Argus");
```

Les règles à retenir :

- `className` au lieu de `class`
- balises auto-fermantes obligatoires : `<img />`, `<input />`
- une expression JavaScript se met entre accolades : `{room.name}`
- **un seul élément racine** par retour, ou un Fragment `<>...</>`

## Props et state

```tsx
function RoomCard({ name, remainingSeconds }: { name: string; remainingSeconds: number }) {
  // name et remainingSeconds sont des props : on ne les modifie jamais
  return <div>{name} - {remainingSeconds}s</div>;
}

function Dashboard() {
  const [selectedId, setSelectedId] = useState<string | null>(null); // state
  return <RoomList onSelect={setSelectedId} selected={selectedId} />;
}
```

La donnée descend par les props, les actions remontent par des fonctions passées en props (`onSelect`).

## Le piège classique

**Modifier une prop ou muter le state directement.** `props.items.push(x)` ou `state.count++` ne déclenchent aucun rendu et corrompent les données du parent. On ne modifie jamais une prop, et on remplace le state via son setter avec une nouvelle valeur (voir la fiche sur les références).

## Questions fréquentes

**Quand un composant se re-rend-il ?** Quand son state change, quand son parent se re-rend, ou quand un contexte qu'il lit change. Les props qui changent sont la conséquence du rendu du parent. Le jour 2 détaille ce point.

**Pourquoi un seul élément racine ?** Une fonction ne retourne qu'une valeur. Un Fragment permet de regrouper sans ajouter de nœud DOM.

**`key` dans une liste ?** Chaque élément d'un `.map` a besoin d'une `key` stable et unique (l'identifiant de la donnée, pas l'index quand la liste peut changer).

## À retenir

- Composant = fonction (majuscule) qui retourne du JSX
- Props : lecture seule, descendent du parent. State : interne, déclenche un rendu
- JSX est du sucre pour `createElement` : `className`, balises fermées, un seul parent
- On ne mute jamais une prop ni le state : on crée une nouvelle valeur
