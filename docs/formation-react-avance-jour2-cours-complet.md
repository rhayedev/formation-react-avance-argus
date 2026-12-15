# Formation React Avancé : Jour 2
## Fiche de cours complet : Performance et Tests

Cette fiche couvre l'intégralité de la théorie du jour 2. Chaque section est numérotée pour permettre des renvois précis depuis les fiches de TP (ex. "voir §2.3"). Le contenu enseigné reflète l'état de l'art 2026 (React 19.2, la version des starters ; React 19.3 est sortie depuis sans impact sur ce contenu). Les anciennes pratiques encore rencontrées sur des projets existants sont signalées par un encart "**Repère historique**", à connaître pour ne pas être perdu face à du code hérité, mais qui ne font pas l'objet d'un TP dédié.

---

## 1. Réconciliation et Virtual DOM

### 1.1 Le problème que résout le Virtual DOM

Manipuler le DOM réel est coûteux : chaque changement peut déclencher un recalcul de mise en page (reflow) et un nouveau rendu visuel (repaint) du navigateur. Une application qui manipulerait le DOM directement à chaque changement de donnée multiplierait ces opérations coûteuses.

Le Virtual DOM est une représentation légère, en mémoire JS, de l'arbre d'éléments à afficher. À chaque rendu, React construit un nouvel arbre virtuel, le compare à l'arbre virtuel précédent, et ne répercute sur le DOM réel que les différences trouvées, regroupées en un minimum d'opérations.

### 1.2 L'algorithme de réconciliation : diffing par type et par position

React ne fait pas un diff générique optimal (ce problème est algorithmiquement coûteux pour des arbres quelconques). Il applique des heuristiques pragmatiques :

- **Deux éléments de types différents** (`<div>` puis `<span>` au même endroit) produisent des arbres différents : React détruit l'ancien sous-arbre et reconstruit entièrement le nouveau, plutôt que de chercher à réconcilier leur contenu.
- **Deux éléments de même type** sont comparés attribut par attribut ; seuls les attributs modifiés sont mis à jour dans le DOM réel.
- **Les listes d'enfants** sont comparées par position par défaut, sauf si chaque enfant porte une prop `key`, auquel cas React apparie les enfants par clé plutôt que par position (voir §1.3).

### 1.3 Le rôle de la clé (`key`) dans les listes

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

Sans `key` stable, React compare les enfants par position : si une salle est insérée en tête de liste, tous les `RoomCard` "glissent" d'une position, et React croit que chacun d'eux a changé de contenu, alors qu'en réalité aucun n'a changé, ils ont juste changé de position. Résultat : re-render de tous les `RoomCard`, perte d'état local éventuel (un champ de saisie en cours d'édition, par exemple), animations qui repartent de zéro.

Avec une `key` stable (l'identifiant de la salle, jamais son index dans le tableau), React apparie chaque élément à sa clé précédente : seule la salle réellement ajoutée déclenche un rendu, les autres sont reconnues comme inchangées et déplacées telles quelles.

Piège classique : utiliser l'index du tableau comme clé (`key={index}`) revient exactement au même problème que l'absence de clé dès que l'ordre de la liste peut changer.

### 1.4 Ce qui déclenche un re-render

Un composant se re-rend quand : son propre state change (`useState`, `useReducer`), son composant parent se re-rend (par défaut, tous les enfants re-rendent avec lui, indépendamment de leurs props), ou une valeur de contexte qu'il consomme change (jour 1, §4.3).

Point souvent mal compris : un enfant re-rend **même si ses props n'ont pas changé**, simplement parce que son parent a re-rendu. C'est le comportement par défaut de React, corrigé au besoin par la mémoization (§2).

### 1.5 Pourquoi profiler avant d'optimiser

Le diffing et le re-render sont rapides dans l'immense majorité des cas : la réconciliation elle-même n'est quasiment jamais le goulot d'étranglement. Les vrais problèmes de performance viennent généralement d'un re-render répété d'un sous-arbre coûteux (beaucoup de nœuds, calculs lourds dans le corps du composant) plutôt que du mécanisme de diffing en lui-même.

D'où l'approche méthodique : mesurer avec le profiler avant d'ajouter de la mémoization (§2) à l'aveugle, une mémoization mal ciblée ajoute de la complexité sans gain, voire dégrade la performance (comparer les dépendances a lui-même un coût).


### 1.6 Profiler les re-renders : React DevTools et Chrome DevTools

Mesurer avant d'optimiser (§1.5) suppose de savoir manipuler quelques outils, du plus rapide au plus précis. Les trois se combinent : le premier confirme un soupçon en 30 secondes, le deuxième explique pourquoi un composant se re-rend, le troisième montre combien de temps le navigateur est bloqué.

#### Outil 1 : `console.count`, le réflexe de 30 secondes

Ajouter une ligne dans le corps du composant suspect affiche, dans la console du navigateur, le nombre cumulé de rendus :

```tsx
function RoomCard({ room }: RoomCardProps) {
  console.count(`Render RoomCard: ${room.name}`);
  // ...
}
```

Si une seule salle reçoit un événement mais que toutes les cartes incrémentent leur compteur, le soupçon est confirmé. En revanche, `console.count` ne dit ni **pourquoi** le composant s'est re-rendu, ni **combien de temps** son rendu a coûté. Ces lignes sont des témoins temporaires, à retirer une fois le diagnostic terminé.

En développement, `StrictMode` (activé dans `main.tsx`) exécute volontairement chaque rendu **deux fois** pour détecter les effets de bord : les compteurs affichés sont donc doublés par rapport à un build de production. Seules les valeurs relatives comptent (une carte qui compte autant que les autres alors qu'elle n'a rien reçu), pas la valeur absolue.

#### Outil 2 : le Profiler de React DevTools

React Developer Tools est une extension de navigateur (Chrome, Firefox, Edge) qui ajoute deux onglets aux outils de développement : **Components** (l'arbre de composants) et **Profiler** (l'enregistrement des rendus).

Avant le premier enregistrement, ouvrir les réglages du Profiler (icône d'engrenage) et cocher **"Record why each component rendered while profiling"**. Sans cette option, le Profiler indique qu'un composant a rendu, mais pas la raison.

Déroulé d'une session de profiling :

1. Ouvrir l'onglet **Profiler**, cliquer sur le bouton d'enregistrement (rond bleu).
2. Reproduire le scénario à analyser : ici, laisser tourner le simulateur de capteurs 10 à 15 secondes.
3. Arrêter l'enregistrement. Chaque pic de la barre du haut est un **commit** : un cycle où React a appliqué des changements. Les flèches permettent de passer d'un commit à l'autre.
4. Lire le résultat dans l'une des deux vues :
   - **Flamegraph** : l'arbre de composants du commit sélectionné. Une barre **grise** signifie que le composant n'a **pas** rendu pendant ce commit ; une barre colorée a rendu, du bleu (rapide) au jaune (le plus lent du commit). La largeur reflète le temps de rendu.
   - **Ranked** : les composants du commit triés du plus lent au plus rapide, pour repérer les coûteux d'un coup d'oeil.
5. Cliquer sur un composant : le panneau de droite affiche sa durée de rendu et, grâce à l'option cochée plus haut, **la raison** du rendu (*"The parent component rendered"*, *"Props changed: room"*, *"Hooks changed"*, *"Context changed"*).

Ces raisons sont le coeur du diagnostic. Un composant qui rend avec *"The parent component rendered"* alors que ses props n'ont pas changé est précisément le cas que `React.memo` (§2.3) corrige. Un rendu dû à *"Context changed"* alors que la valeur du contexte n'a pas réellement changé pointe vers une `value` recréée à chaque rendu du Provider (§2.8).

Dans l'onglet **Components**, l'option **"Highlight updates when components render"** (réglages généraux) dessine un cadre coloré autour de chaque composant à l'écran qui se re-rend. C'est un excellent outil de démonstration : on voit visuellement toute une colonne de cartes clignoter alors qu'une seule a reçu un événement.

#### Outil 3 : l'onglet Performance de Chrome DevTools

Le Profiler de React répond à "qui s'est re-rendu et pourquoi". L'onglet **Performance** de Chrome répond à "est-ce que l'utilisateur le ressent", en montrant ce que fait le navigateur dans son ensemble (JavaScript, calcul de styles, mise en page, peinture).

1. Ouvrir Chrome DevTools, onglet **Performance**.
2. Dans les réglages de capture (engrenage), choisir **CPU : 4x slowdown**. Un ordinateur de développement est bien plus rapide que le téléphone d'un utilisateur : ralentir artificiellement le processeur rend visibles des problèmes qui passent inaperçus sur une machine puissante.
3. Cliquer sur le bouton d'enregistrement, reproduire le scénario quelques secondes, arrêter.
4. Sur la ligne **Main** (le thread principal), repérer les **Long tasks** : tâches de plus de 50 ms, signalées par un coin rouge. Pendant une longue tâche, la page ne répond plus aux clics.
5. Sélectionner une tâche longue et ouvrir l'onglet **Bottom-Up** en bas : il classe les fonctions par temps passé. Une fonction applicative qui domine la liste (ici, un calcul appelé depuis le corps d'un composant) désigne ce qu'il faut optimiser.

En mode développement, React 19.2 ajoute en plus des pistes dédiées dans l'onglet Performance (**Scheduler** et **Components**) qui affichent directement les rendus de composants sur la chronologie, sans quitter Chrome DevTools.

#### Mesurer dans de bonnes conditions

- **Amplifier le problème.** Avec 5 salles, le coût est à peine visible. Le starter Argus accepte un paramètre d'URL : `/?rooms=20` affiche 20 salles, de quoi rendre les rendus inutiles mesurables.
- **Mode développement ou production ?** Le Profiler de React fonctionne en mode développement (`npm run dev`), au prix de rendus plus lents et doublés par `StrictMode`. Les durées absolues y sont gonflées : on compare des avant/après dans les **mêmes conditions** plutôt que de se fier à un chiffre isolé.
- **Un scénario, une mesure.** Toujours reproduire exactement le même scénario avant et après une modification, sinon la comparaison ne prouve rien.

#### La démarche en quatre temps

| Étape | Question | Outil |
|---|---|---|
| Observer | Quel est le symptôme (lenteur, clignotement, gel) ? | Utilisation de l'application, onglet Performance |
| Localiser | Quels composants rendent, combien de fois, pendant combien de temps ? | Profiler React (Ranked, Flamegraph), `console.count` |
| Expliquer | Pourquoi rendent-ils ? | "Why did this render?" du Profiler |
| Vérifier | Le correctif a-t-il amélioré la mesure ? | Même scénario, même outil, avant et après |

---

## 2. Mémoization : du geste automatique au mécanisme sous-jacent

### 2.1 Le React Compiler : la mémoization automatique

Le React Compiler est stable depuis octobre 2025. C'est un outil qui s'exécute à la compilation (intégré à Vite, Next.js et d'autres bundlers) et insère automatiquement la mémoization équivalente à `React.memo`/`useMemo`/`useCallback`, en analysant le code du composant pour déterminer ce qui peut être mémoïsé sans danger.

Concrètement, le compiler mémoïse les **valeurs** calculées dans le corps d'un composant (équivalent de `useMemo`), les **fonctions** créées dans ce corps (équivalent de `useCallback`), la `value` d'un Provider de Context (§2.8) et les éléments JSX d'un composant dont les entrées n'ont pas changé, ce qui évite de re-rendre un enfant écrit directement dans ce JSX.

Une limite importante : le compiler n'ajoute **pas** de frontière `React.memo` autour des composants rendus à l'intérieur d'une boucle `.map(...)`. Dans une liste, chaque élément est créé à chaque rendu du parent et le composant d'élément se ré-exécute, même si son travail interne est mémoïsé (le calcul coûteux n'est pas refait, mais la fonction du composant tourne quand même). Pour que la ligne d'une liste saute entièrement son rendu, `React.memo` sur le composant d'élément reste utile, y compris avec le compiler activé. C'est ce que montre le TP5.

Sur un projet avec le compiler activé, écrire la mémoization à la main devient l'exception plutôt que la norme. Les cas où elle reste utile se sont resserrés à quelques situations précises : intégration avec une librairie tierce qui dépend d'une référence stable pour son fonctionnement interne (ex. certains state managers, `watch` de react-hook-form), code dans un `try/catch` que le compiler ne peut pas analyser en sécurité, ou réglage fin après une mesure de performance qui montre que l'heuristique automatique ne suffit pas (typiquement, un composant d'élément de liste, voir ci-dessus).

Le compiler est conçu pour être conservateur : quand il ne peut pas garantir la sécurité d'une optimisation, il s'abstient plutôt que de risquer un résultat incorrect. Une directive explicite (`"use no memo"`) permet aussi d'exclure volontairement un composant si son optimisation automatique pose problème.

### 2.2 Pourquoi le mécanisme manuel reste à connaître

Deux raisons concrètes, indépendantes du fait que le compiler fasse le travail à la place du développeur sur un projet qui l'a activé :

- **Diagnostiquer.** Comprendre ce que fait `React.memo`/`useMemo`/`useCallback` reste le seul moyen de lire ce que le compiler a inséré, de repérer les cas qu'il ne couvre pas, et de savoir quand une directive `"use no memo"` est justifiée plutôt qu'un contournement de confort.
- **Maintenir l'existant.** Une grande partie du code React en production n'a pas encore activé le compiler. Reconnaître et modifier ce code correctement suppose de savoir manipuler la mémoization manuelle.

Le TP de cette demi-journée se fait donc volontairement **compiler désactivé** sur le starter Argus : c'est ce qui rend le mécanisme observable et évaluable. Une fois le TP terminé, réactiver le compiler sur le même code permet de comparer directement ce qu'il aurait fait automatiquement.

### 2.3 React.memo

`React.memo` enveloppe un composant pour éviter son re-render si ses props n'ont pas changé (comparaison superficielle, prop par prop, par référence, jour 1, §1.2).

```tsx
const RoomCard = React.memo(function RoomCard({ room, onSelect }: RoomCardProps) {
  return (
    <button type="button" onClick={() => onSelect(room.id)}>
      {room.name}
    </button>
  );
});
```

Sans `React.memo`, `RoomCard` re-rendrait à chaque rendu du parent (§1.4), même si `room` et `onSelect` n'ont pas changé. Avec `React.memo`, React compare chaque prop à sa valeur précédente et saute le rendu si toutes sont identiques par référence.

### 2.4 useMemo

`useMemo(fn, deps)` mémoize la **valeur retournée** par `fn`, recalculée seulement si un élément de `deps` a changé de référence.

```tsx
function RoomCard({ room }: { room: Room }) {
  const progress = useMemo(
    () => room.puzzles.filter((p) => p.status === "solved").length / room.puzzles.length,
    [room.puzzles]
  );

  return <ProgressBar value={progress} />;
}
```

Utile pour un calcul réellement coûteux (filtrage/tri d'une grande liste, agrégation), ou pour stabiliser la référence d'un objet/tableau passé à un composant enveloppé de `React.memo` (sans ça, un nouvel objet recréé à chaque rendu casserait la mémoization du §2.3, même à contenu identique, jour 1, §1.2).

### 2.5 useCallback

`useCallback(fn, deps)` mémoize la **référence de la fonction** elle-même.

```tsx
function RoomList({ rooms }: { rooms: Room[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
    setHistory((h) => [...h, id]);
  }, []);

  return (
    <>
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} onSelect={handleSelect} />
      ))}
    </>
  );
}
```

Sans `useCallback`, `handleSelect` serait une nouvelle fonction à chaque rendu de `RoomList`, ce qui casserait la mémoization de `RoomCard` (§2.3) : `onSelect` changerait de référence à chaque fois, même si son comportement est identique.

Inutile, en revanche, d'envelopper un **setter** de `useState` : `setSelectedId` garde la même référence d'un rendu à l'autre, par construction. Si la fonction ne fait que l'appeler, on passe le setter directement (`onSelect={setSelectedId}`). `useCallback` sert pour une fonction qui fait autre chose, comme ici.

### 2.6 Composants purs et limites de la mémoization

Un composant est "pur" au sens de React quand son rendu ne dépend que de ses props (pas d'état externe caché, pas de mutation). `React.memo` ne fonctionne correctement que sur des composants purs : un composant qui lit une valeur externe (variable globale, `Date.now()`, contexte non déclaré) peut sauter un rendu nécessaire, produisant un affichage obsolète.

Mémoiser un composant qui re-reçoit de toute façon des props différentes à chaque rendu (le cas le plus fréquent en pratique) n'apporte aucun bénéfice : la comparaison des props a un coût, pour un résultat qui déclenche le rendu de toute façon. C'est exactement ce que le React Compiler (§2.1) évite en n'ajoutant de mémoization que là où son analyse montre un bénéfice réel, un des arguments en sa faveur face à une mémoization manuelle appliquée par réflexe.

### 2.7 Piège classique : `memo` + callback non stabilisé

```tsx
// ❌ RoomCard mémoïsé, mais onSelect recréé à chaque rendu du parent
function RoomList({ rooms }: { rooms: Room[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <>
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} onSelect={(id) => setSelectedId(id)} />
      ))}
    </>
  );
}
```

Ici, `RoomCard` a beau être enveloppé de `React.memo` (§2.3), la prop `onSelect` est une fonction fléchée inline recréée à chaque rendu de `RoomList` : sa référence change systématiquement, donc la mémoization ne sert jamais. C'est l'erreur la plus fréquente en TP : mémoiser un composant sans stabiliser les fonctions et objets qu'on lui passe en props.


### 2.8 Piège : la valeur d'un Context recréée à chaque rendu

Tout composant qui consomme un contexte re-rend quand la `value` du Provider change **par référence** (jour 1, §4.3). Or, un objet littéral écrit dans le corps du Provider est une nouvelle référence à chaque rendu du Provider :

```tsx
// ❌ `value` est un nouvel objet à chaque rendu de GameSessionProvider
export function GameSessionProvider({ children }: { children: ReactNode }) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const value = { selectedRoomId, selectRoom: setSelectedRoomId, theme: "dark" as const };
  return <GameSessionContext value={value}>{children}</GameSessionContext>;
}
```

Dès que le parent du Provider re-rend (ici `App`, à chaque événement capteur), tous les consommateurs re-rendent, même si `selectedRoomId` n'a pas bougé. Pire : un composant consommateur enveloppé de `React.memo` re-rend quand même, car `memo` ne protège que contre un changement de **props**, pas contre un changement de contexte.

Correction : stabiliser la valeur avec `useMemo`. Ici, `selectRoom` est directement le setter `setSelectedRoomId`, déjà stable (§2.5) : il n'a pas besoin de `useCallback`.

```tsx
const value = useMemo<GameSession>(
  () => ({ selectedRoomId, selectRoom: setSelectedRoomId, theme: "dark" }),
  [selectedRoomId],
);
```

Si la valeur contenait une fonction qui fait autre chose qu'appeler un setter (par exemple enregistrer la sélection dans un historique), cette fonction devrait être stabilisée avec `useCallback` et ajoutée aux dépendances du `useMemo`.

Autre approche, souvent plus simple : ne pas faire consommer le contexte par chaque élément d'une liste. Le composant parent de la liste lit le contexte une seule fois et passe à chaque élément des props simples (`isSelected`, `onSelect`). L'élément devient alors un **composant pur** (§2.6), facile à mémoïser avec `React.memo`.

---

## 3. Code splitting

### 3.1 Le problème du bundle monolithique

Sans découpage, l'intégralité du code JS de l'application est envoyée au navigateur en un seul fichier (ou presque), y compris le code de fonctionnalités que l'utilisateur ne visitera peut-être jamais dans cette session. Plus le bundle est gros, plus le temps avant que la page devienne interactive augmente.

### 3.2 React.lazy et Suspense

`React.lazy` déclare un composant dont le code ne sera chargé qu'au moment où il est effectivement rendu pour la première fois. `Suspense` définit ce qui s'affiche pendant ce chargement.

```tsx
const StatsView = lazy(() => import("./StatsView"));

function ConsolePanel({ activeTab }: { activeTab: string }) {
  return (
    <Suspense fallback={<Spinner />}>
      {activeTab === "stats" && <StatsView />}
    </Suspense>
  );
}
```

Le fichier contenant `StatsView` (et ses propres dépendances) n'est demandé au réseau que lorsque `activeTab` vaut `"stats"` pour la première fois. Tant que le composant n'a jamais été affiché, aucun octet de son code n'est téléchargé.

`React.lazy` attend un module qui expose le composant en **export par défaut** (`export default function StatsView`). Pour un export nommé, on adapte : `lazy(() => import("./StatsView").then((m) => ({ default: m.StatsView })))`.

Pour vérifier le résultat, deux contrôles : la sortie de `npm run build` liste les fichiers produits (un fichier supplémentaire apparaît pour la vue découpée, et le fichier principal maigrit), et l'onglet **Network** de Chrome DevTools montre le fichier de la vue n'être demandé qu'au premier clic sur l'onglet.

### 3.3 Où découper : route-based vs feature-based

- **Découpage par route** : chaque page/écran principal de l'application est un point de `lazy()`. Le cas le plus courant, le plus simple à mettre en place avec un routeur.
- **Découpage par fonctionnalité** : à l'intérieur d'une même page, une fonctionnalité secondaire, lourde et pas toujours utilisée (un éditeur riche, un graphique complexe, un panneau de debug) devient son propre point de `lazy()`. C'est le cas d'Argus : les onglets "Supervision", "Statistiques" et "Debug capteurs" vivent sur le même écran, mais un seul est visible à la fois. La vue Statistiques embarque une librairie de graphiques (`recharts`) qui pèse plus que tout le reste de l'application : c'est un candidat naturel au découpage par fonctionnalité plutôt que par route.

### 3.4 Fallback, erreurs et Error Boundary

`Suspense` gère l'état de chargement, pas les erreurs de chargement (échec réseau, module introuvable). Pour ça, un `ErrorBoundary` (classe React avec `componentDidCatch` ou une librairie comme `react-error-boundary`) doit envelopper le `Suspense` :

```tsx
<ErrorBoundary fallback={<p>Impossible de charger cette vue.</p>}>
  <Suspense fallback={<Spinner />}>
    <StatsView />
  </Suspense>
</ErrorBoundary>
```

Sans `ErrorBoundary`, une erreur de chargement du module fait planter tout l'arbre React au-dessus, pas seulement la partie concernée.

**Piège du bouton « Réessayer ».** Un composant `lazy` garde en mémoire le résultat de son import, **y compris un échec** : une fois le chargement raté, il relance la même erreur sans refaire de requête. Réinitialiser l'Error Boundary ne suffit donc pas (vérifié sur Argus : une seule requête, l'erreur revient). Pour une vraie nouvelle tentative, il faut créer un nouveau composant `lazy` :

```tsx
const loadStats = () => import("./StatsView");

function StatsPanel() {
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
        <StatsView />
      </Suspense>
    </ErrorBoundary>
  );
}
```

Vérifié sur Argus en build de production : avec ce montage, le clic sur « Réessayer » relance une requête et la vue s'affiche sans recharger la page.

---

## 4. Tests : stratégie et outillage

### 4.1 État de l'art

React Testing Library (RTL) est le choix par défaut pour les tests de composants React : sa philosophie, tester ce que voit et fait un utilisateur, pas les détails d'implémentation, reste robuste face aux changements internes de React. Vitest est le lanceur de tests enseigné dans cette formation, aligné avec le starter Vite du fil rouge. Playwright est l'outil enseigné pour les tests end-to-end.

Le reste de la pyramide de tests garde sa forme habituelle : beaucoup de tests unitaires/composants rapides et ciblés (Vitest + RTL), une couche plus fine de tests d'intégration, et un nombre volontairement restreint de tests end-to-end qui valident des parcours complets dans un vrai navigateur (§4.6).

> **Repère historique.** `enzyme` a longtemps été l'outil de référence pour les tests de composants, mais sa dernière publication date de 2019 et il ne dispose d'aucun adaptateur officiel pour React 19 (son installation est directement refusée par npm sur un projet React 19). Un projet ancien qui utilise encore enzyme est un projet à migrer, pas un modèle à suivre.
>
> `Jest` reste largement présent sur les projets existants et pour React Native ; son API est quasiment identique à celle de Vitest (`describe`, `it`, `expect`, mocking), donc ce qui est appris ici reste directement transférable. `Cypress` reste également rencontré sur des projets existants, avec des concepts communs à Playwright (piloter un vrai navigateur, cibler par rôle accessible, attendre les états asynchrones).

### 4.2 Vitest : structure, matchers, mocking

```tsx
import { describe, it, expect } from "vitest";

describe("formatRemainingTime", () => {
  it("formate 90 secondes en 1:30", () => {
    expect(formatRemainingTime(90)).toBe("1:30");
  });

  it("formate 0 seconde en 0:00", () => {
    expect(formatRemainingTime(0)).toBe("0:00");
  });
});
```

- `describe` regroupe des tests liés ; `it`/`test` déclare un cas de test individuel.
- `expect(valeur).matcher(...)` : Vitest fournit une bibliothèque de matchers (`toBe`, `toEqual`, `toHaveBeenCalledWith`, `toThrow`...), compatible avec ceux de Jest.
- Le mocking (`vi.fn()`, `vi.mock(...)`) remplace une dépendance réelle par une version contrôlée en test, utile pour isoler la logique testée d'un appel réseau, d'un timer, ou d'un module tiers.

### 4.3 React Testing Library : tester comme l'utilisateur

Principe directeur : interroger le DOM rendu comme le ferait un utilisateur (par texte visible, rôle accessible, label) plutôt que d'inspecter l'état interne ou les détails d'implémentation du composant.

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("le bouton d'indice se désactive après 3 indices envoyés", async () => {
  render(<HintButton maxHints={3} />);
  const button = screen.getByRole("button", { name: /envoyer un indice/i });

  await userEvent.click(button);
  await userEvent.click(button);
  await userEvent.click(button);

  expect(button).toBeDisabled();
});
```

`getByRole` recherche l'élément par son rôle accessible (`button`) et son nom accessible (le texte visible), un test qui casse si le libellé change de façon incompréhensible pour un utilisateur, mais qui survit à un refactor interne (renommage de state, changement de structure de balisage) qui ne change rien à ce que voit l'utilisateur.

### 4.4 Tester un composant

Étapes types : rendre le composant (`render`), interagir avec (`userEvent`), vérifier le résultat visible (`expect(screen...)`). L'exemple du §4.3 (`HintButton`) en est une instance directe.

### 4.5 Tester un hook personnalisé

Un hook ne peut pas être appelé en dehors d'un composant (jour 1, §3.1) : `renderHook` de RTL crée un composant hôte minimal pour l'exécuter et exposer son résultat.

```tsx
import { renderHook, act } from "@testing-library/react";
import { vi, describe, it, expect } from "vitest";

describe("useCountdown", () => {
  it("décrémente chaque seconde et s'arrête à 0", () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();
    const { result } = renderHook(() => useCountdown(2, onExpire));

    expect(result.current).toBe(2);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(1);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });
});
```

Piège à connaître : `useCountdown` arme son timer suivant **après** chaque re-render. Un seul `act(() => vi.advanceTimersByTime(2000))` ne fait donc avancer le décompte que d'une seconde (le deuxième timer n'existe pas encore pendant le bloc). On avance une seconde à la fois, dans des `act` séparés, comme dans l'exemple ci-dessus. Pensez aussi à `vi.useRealTimers()` dans un `afterEach` pour ne pas contaminer les tests suivants.

`vi.useFakeTimers()` remplace les timers réels par des timers contrôlés manuellement (`vi.advanceTimersByTime`) : indispensable pour tester `useCountdown` (jour 1, §3.5) sans attendre réellement les secondes qui s'écoulent. `act(...)` garantit que les mises à jour de state déclenchées par l'avancée du timer sont traitées avant l'assertion suivante.

### 4.6 Tests end-to-end avec Playwright

Un test E2E pilote un vrai navigateur pour valider un parcours complet (ouvrir l'application, cliquer, remplir un formulaire, vérifier le résultat affiché), à la différence des tests de composants du §4.3 qui rendent un composant isolé dans un environnement simulé (jsdom).

```ts
import { test, expect } from "@playwright/test";

test("le MJ sélectionne une salle et marque une énigme comme résolue", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /Le Tombeau Maudit/ }).click();
  await expect(page.getByRole("heading", { name: "Le Tombeau Maudit", level: 2 })).toBeVisible();

  await page.getByRole("button", { name: "Marquer résolue" }).first().click();

  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "33");
});
```

Comme RTL (§4.3), Playwright cible les éléments par rôle accessible plutôt que par sélecteur CSS fragile, et attend automatiquement les états asynchrones (chargement, animation) plutôt que d'utiliser des délais fixes.

Un nombre restreint de tests E2E ciblés sur les parcours critiques (ceux qui, s'ils cassent, bloquent réellement un utilisateur) suffit généralement : ils sont plus lents et plus coûteux à maintenir que les tests de composants, donc mieux réservés à ce que les tests plus bas dans la pyramide (§4.1) ne peuvent pas couvrir seuls.

Mise en place dans le starter : `npx playwright install chromium` télécharge le navigateur de test (une seule fois, à faire dès le début du jour 2 : les tests d'acceptation du TP6 en ont déjà besoin), `playwright.config.ts` déclare l'URL de base et la commande qui démarre l'application (`npm run dev`), et `npm run e2e` lance les tests du dossier `e2e/`. `npx playwright test --ui` ouvre un mode interactif pratique pour déboguer un test qui échoue.

### 4.7 Configurer Vitest et React Testing Library

Vitest réutilise la configuration de Vite : le bloc `test` s'ajoute à `vite.config.ts`, avec `defineConfig` importé depuis `vitest/config` (qui connaît cette clé).

```ts
// vite.config.ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",                 // simule un navigateur dans Node
    setupFiles: ["./src/test/setup.ts"],  // exécuté avant chaque fichier de test
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
```

```ts
// src/test/setup.ts
import "@testing-library/jest-dom/vitest"; // matchers comme toBeInTheDocument, toHaveFocus, toHaveValue
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup(); // démonte les composants rendus entre deux tests
});
```

Les fonctions de test (`describe`, `it`, `expect`, `vi`) sont importées explicitement depuis `"vitest"` dans chaque fichier. Les tests se placent à côté du code qu'ils testent (`HintForm.test.tsx` à côté de `HintForm.tsx`). `npm test` lance Vitest en mode "watch" : il rejoue les tests concernés à chaque sauvegarde. `npm run test:run` fait une exécution unique, plus pratique pour vérifier une configuration. Tant qu'aucun fichier de test n'existe, Vitest peut sortir en erreur avec « No test files found » : c'est normal, le message disparaît avec le premier test. L'option `include` limitée à `src/` évite que Vitest essaie de lancer les tests Playwright du dossier `e2e/`.

### 4.8 Remplacer une dépendance avec `vi.mock`

`vi.mock(chemin, fabrique)` remplace un module entier pour la durée du fichier de test. C'est l'outil adapté quand le composant testé dépend d'un module lent, aléatoire ou externe (calcul coûteux, appel réseau, horloge) :

```tsx
import { vi } from "vitest";

// Remplace le calcul réel (volontairement lent) par une version contrôlée.
vi.mock("../lib/estimateCompletion", () => ({
  estimateCompletion: () => 42,
}));
```

L'appel est automatiquement remonté en haut du fichier : le composant importé juste après reçoit déjà la version remplacée. On teste ensuite le rendu avec une valeur connue (`expect(screen.getByText("Fin estimée : 42 min")).toBeInTheDocument()`).

Pour de simples fonctions passées en props (callbacks), `vi.fn()` suffit : `const onSelect = vi.fn()` puis `expect(onSelect).toHaveBeenCalledWith("tombeau-maudit")`.

---

## Récapitulatif : table de références pour les fiches de TP

| TP | Notion clé | Référence |
|---|---|---|
| TP4 | Profiling perf, re-renders en cascade | §1.4 à §1.6 |
| TP5 | Mémoization manuelle (compiler désactivé), puis comparaison avec le compiler | §2.1 à §2.8 |
| TP6 | Code splitting (`lazy`, `Suspense`, Error Boundary) | §3.2 à §3.4 |
| TP7 | Tests (composant, hook personnalisé, mocking), introduction à Playwright | §4.2 à §4.8 |
