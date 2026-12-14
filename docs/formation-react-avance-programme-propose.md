### Jour 1 : Rappels et concepts avancés

- **Révisions et rappels**
    - Environnement : `npm`, `yarn`, `npx`, `NodeJS`, `V8`, `React`
    - ES6 (Promesses, async/await, closures, valeurs primitives et par référence, mémoization)
    - Bases TypeScript (types, interfaces) et rappels sur React (`JSX`, `state`, `props`, `hooks`), en fichiers `.tsx`
- **Concepts avancés et patterns**
    - Hooks avancés et fonctionnement interne (modèle mental), y compris `useEffectEvent` et le hook `use()`
    - Contextes React
    - Références (`refs`)

***Mises en pratique :***
- *Création et utilisation d'un contexte*
- *Utilisation de useRef pour accéder aux fonctionnalités DOM*
- *Typage d'un composant React*

### Jour 2 : Performance et Tests

- **Performance**
    - Fonctionnement du mécanisme de réconciliation
    - Virtual DOM et implications sur les performances applicatives
    - Le React Compiler et la mémoization automatique
    - Mémoization manuelle des composants, hooks et composants purs (`React.memo`, `useMemo`, `useCallback`)
    - Splitter son code (Lazy Loading, Suspense API)
- **Tests**
    - Stratégie de tests et état de l'art (React Testing Library, Vitest, Playwright)
    - Vitest, React Testing Library et mocking
    - Introduction aux tests end-to-end avec Playwright

***Mises en pratique :***
- *Optimiser le chargement d'une page via le code splitting*
- *Utilisation de Chrome DevTools pour débugger un problème de performance*
- *Test d'un composant et d'un hook React*

### Jour 3 : Gestion de l'état et écosystème React

- **Gestion d'état au sein d'une application React**
    - État de l'art sur la gestion d'état (Hooks, Context, State Management Libraries, API Fetching)
    - Introduction à TanStack Query (Queries et Mutations)

***Mises en pratique :***
- *Récupérer et modifier des données API avec TanStack Query*

#### Bonus & Options

En fonction des besoins, du temps disponible et du profil des participants, les modules ci-dessous peuvent être abordés :

- CSS et React
    - Tailwind CSS
    - CSS Modules
    - styled-components
- Patterns & Composition
- Gestion d'état globale
    - Zustand
    - Jotai
    - MobX/MobX-state-tree
- Utilisation d'une librairie de gestion de formulaires
    - react-hook-form
    - TanStack Form
- Introduction à Next.js (App Router, Server Components)
- Class Components (les class components n'étant pas abordés dans cette formation)
- Internationalisation avec react-i18next
