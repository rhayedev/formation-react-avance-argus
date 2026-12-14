# Fiche - React.lazy et Suspense

**En une phrase** : `React.lazy` déclare un composant dont le code n'est chargé qu'à son premier rendu, et `Suspense` définit ce qui s'affiche pendant ce chargement.

## Définitions

- **`lazy(() => import("./X"))`** : crée un composant paresseux. Le fichier n'est demandé au réseau que lorsque le composant est rendu pour la première fois.
- **`Suspense`** : composant qui affiche son `fallback` tant que ses enfants "attendent" quelque chose (ici, le chargement d'un module).
- **Fallback** : l'interface provisoire (un spinner, un squelette).

## Exemple

```tsx
import { lazy, Suspense } from "react";

const StatsView = lazy(() => import("./StatsView"));

function ConsolePanel({ activeTab }: { activeTab: string }) {
  return (
    <Suspense fallback={<Spinner />}>
      {activeTab === "stats" && <StatsView />}
    </Suspense>
  );
}
```

Le fichier contenant `StatsView` (et ses dépendances) n'est téléchargé que lorsque `activeTab` vaut `"stats"` pour la **première fois**. Tant que la vue n'a jamais été affichée, aucun octet de son code n'est transféré.

## Export par défaut obligatoire

`lazy` attend un module qui expose le composant en **export par défaut** (`export default function StatsView`). Pour un **export nommé**, on adapte :

```tsx
const StatsView = lazy(() =>
  import("./StatsView").then((m) => ({ default: m.StatsView }))
);
```

## Où placer `Suspense`

- **Au-dessus** des composants paresseux, à un niveau qui a du sens pour l'interface : autour de la zone de contenu, pas autour de toute l'application.
- Un seul `Suspense` peut couvrir plusieurs composants paresseux : le fallback s'affiche tant qu'**un** d'eux charge.
- On peut imbriquer des `Suspense` pour des fallbacks plus précis.

## Le piège classique

**Déclarer `lazy` dans le corps d'un composant.** À chaque rendu, une nouvelle fonction `lazy` est créée, donc un nouveau type de composant : l'ancien est détruit (fiche 24), le chargement relancé et l'état perdu. `lazy(...)` se déclare **au niveau du module**, une seule fois.

Autre piège : un fallback qui occupe une taille très différente du contenu final, provoquant un décalage visuel brutal.

## Questions fréquentes

**Peut-on précharger ?** Oui : appeler la fonction d'import à l'avance (au survol d'un onglet, par exemple) déclenche le téléchargement sans rendre le composant.

**Et si le chargement échoue ?** `Suspense` ne gère que l'attente, pas l'erreur : voir la fiche suivante.

## À retenir

- `lazy` : chargement au premier rendu. `Suspense` : fallback pendant l'attente
- Export par défaut obligatoire (ou adapter avec `.then`)
- `lazy(...)` se déclare au niveau du module, jamais dans un composant
- Les erreurs de chargement relèvent d'un ErrorBoundary
