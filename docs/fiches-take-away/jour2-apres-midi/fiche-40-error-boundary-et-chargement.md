# Fiche - Error Boundary et échec de chargement

**En une phrase** : `Suspense` gère l'attente mais pas les erreurs ; sans Error Boundary autour, un échec de chargement d'un module fait planter tout l'arbre React au-dessus, pas seulement la vue concernée.

## Définitions

- **Error Boundary** : composant qui intercepte les erreurs levées pendant le rendu de ses descendants et affiche une interface de secours à la place.
- **`react-error-boundary`** : librairie qui fournit un composant `ErrorBoundary` prêt à l'emploi (React n'offre nativement que la version en classe, avec `componentDidCatch`).
- **Fallback d'erreur** : ce qui est affiché quand une erreur est interceptée.

## Montage

```tsx
import { ErrorBoundary } from "react-error-boundary";

<ErrorBoundary fallback={<p>Impossible de charger cette vue.</p>}>
  <Suspense fallback={<Spinner />}>
    <StatsView />
  </Suspense>
</ErrorBoundary>
```

L'`ErrorBoundary` enveloppe le `Suspense` : l'attente est gérée à l'intérieur, l'échec à l'extérieur.

## Pourquoi c'est nécessaire

Sans lui, si le module est introuvable ou si le réseau tombe pendant le chargement, l'erreur remonte jusqu'à la racine et **démonte toute l'application** (écran blanc). Avec lui, seule la zone concernée affiche le message, le reste continue de fonctionner.

## Ce qu'un Error Boundary intercepte, ce qu'il n'intercepte pas

| Intercepté | Non intercepté |
|---|---|
| erreurs de **rendu** des descendants | erreurs dans un **handler** (`onClick`) |
| erreurs dans le chargement d'un module `lazy` | erreurs dans du code **asynchrone** (`setTimeout`, `fetch`) |
| erreurs dans les effets de cycle de vie | erreurs de l'Error Boundary lui-même |

Pour un handler ou du code asynchrone, on utilise `try/catch` ; TanStack Query (jour 3) gère les erreurs de requête.

## Le piège classique : "Réessayer" ne relance pas le chargement

**`React.lazy` met en cache le résultat de son import, y compris un échec.** Si le chargement du module a échoué, le composant paresseux reste dans l'état "rejeté" : un bouton "Réessayer" qui remet l'Error Boundary à zéro (`resetErrorBoundary`) relance un rendu, mais le même composant `lazy` lève **la même erreur** immédiatement, sans nouvelle requête réseau.

Options pour un vrai nouvel essai :

- recharger la page (le plus simple) ;
- créer un **nouveau** composant `lazy` à chaque essai (ci-dessous) ;
- précharger le module et traiter l'échec avant le rendu.

```tsx
const loadStats = () => import("../views/StatsView");

function StatsPanel({ rooms }: { rooms: Room[] }) {
  const [attempt, setAttempt] = useState(0);
  // Un nouveau composant lazy par tentative : lazy met en cache un échec.
  const StatsView = useMemo(() => lazy(loadStats), [attempt]);

  return (
    <ErrorBoundary
      onReset={() => setAttempt((a) => a + 1)}
      fallbackRender={({ resetErrorBoundary }) => (
        <div role="alert">
          <p>Impossible de charger cette vue.</p>
          <button type="button" onClick={resetErrorBoundary}>Réessayer</button>
        </div>
      )}
    >
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <StatsView rooms={rooms} />
      </Suspense>
    </ErrorBoundary>
  );
}
```

Vérifié sur Argus en build de production : avec le même composant `lazy`, le clic sur "Réessayer" ne déclenche aucune requête et l'erreur revient ; avec ce montage, une seconde requête part et la vue s'affiche sans recharger la page.

Pour une application ordinaire, un message clair avec un bouton "Recharger la page" suffit souvent.

## Questions fréquentes

**Un seul Error Boundary pour toute l'application ?** Un à la racine pour le filet de sécurité, plus des boundaries ciblés autour des zones indépendantes pour limiter les dégâts.

**Comment tester l'échec ?** En bloquant la requête du chunk dans l'onglet Network de Chrome (`Block request URL`) puis en ouvrant l'onglet concerné.

## À retenir

- `Suspense` : l'attente. `ErrorBoundary` : l'échec
- Sans boundary, une erreur de chargement fait tomber toute l'application
- Il n'intercepte pas les handlers ni le code asynchrone
- `lazy` met en cache un échec : "Réessayer" nécessite un nouvel import, ou un rechargement
