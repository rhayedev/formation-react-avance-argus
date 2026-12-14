# Fiche - Accéder au DOM avec une ref : focus, scroll, mesure

**En une phrase** : `ref={maRef}` demande à React de ranger le vrai nœud DOM dans `maRef.current` une fois monté ; c'est la sortie de secours pour les actions impératives (donner le focus, faire défiler, mesurer).

## Définitions

- **Ref DOM** : ref passée à l'attribut `ref` d'un élément. React y place le nœud après le montage et la remet à `null` au démontage.
- **Impératif** : on dit au navigateur de faire une action (`focus()`), par opposition au modèle déclaratif de React où l'on décrit un résultat.

## Exemple 1 : focus au montage

```tsx
function HintInput() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return <input ref={inputRef} placeholder="Envoyer un indice..." />;
}
```

On lit `inputRef.current` **dans un effet** (le nœud n'existe qu'après le rendu), avec `?.` car la ref vaut `null` avant le montage.

## Exemple 2 : défilement automatique du fil d'événements

```tsx
function EventFeed({ events }: { events: GameEvent[] }) {
  const feedEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // block: "nearest" : on ne fait défiler que le conteneur, pas toute la page
    feedEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [events.length]);   // à chaque nouvel événement

  return (
    <div className="event-feed">
      {events.map((e) => <EventRow key={e.id} event={e} />)}
      <div ref={feedEndRef} />   {/* sentinelle vide en bas de liste */}
    </div>
  );
}
```

Technique de la **sentinelle** : un élément vide à la fin de la liste, sur lequel on appelle `scrollIntoView`. Plus simple et plus fiable que de calculer des hauteurs.

## Autres usages du même mécanisme

- **Mesurer** un élément : `ref.current.getBoundingClientRect()`.
- **Intégrer une librairie impérative** (canvas, graphique, éditeur de texte) qui a besoin d'un nœud concret.

## Le piège classique

**`block: "start"` (valeur par défaut) ou `scrollIntoView()` sans option** : le navigateur peut faire défiler **toute la page** pour amener la sentinelle en haut de l'écran. Avec `block: "nearest"`, seul le conteneur défile et seulement si nécessaire.

Autres pièges :

- Lire `ref.current` **pendant** le rendu : il vaut `null` au premier rendu.
- Oublier le type générique : `useRef<HTMLInputElement>(null)`, sinon `ref.current` est mal typé.
- Modifier le DOM à la main (`ref.current.textContent = "..."`) : React n'en sait rien et peut écraser le changement au rendu suivant. On lit et on déclenche des actions, on ne reconstruit pas l'interface.

## Questions fréquentes

**Pourquoi `[events.length]` et pas `[events]` ?** Pour ne défiler que quand un événement est **ajouté**, pas quand la liste est simplement recopiée avec le même contenu.

**Faut-il toujours une ref pour le focus ?** Pour un focus déclenché par le code, oui. Pour un focus à la création du champ, l'attribut `autoFocus` existe, mais la ref donne plus de contrôle (par exemple, refocaliser après un envoi).

## À retenir

- `ref` sur un élément : le nœud DOM arrive dans `ref.current` après le montage
- On l'utilise dans un effet ou un handler, jamais pendant le rendu
- Sentinelle + `scrollIntoView({ block: "nearest" })` pour l'auto-scroll
- On lit et on déclenche des actions, on ne reconstruit pas le DOM à la main
