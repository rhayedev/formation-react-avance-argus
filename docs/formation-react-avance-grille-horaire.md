# Formation React Avancé - Grille horaire (ratio 30% théorie / 70% pratique, 3 stagiaires)

Basée sur le programme mis à jour (React 19.2, TypeScript par défaut). Une pause de 15 min est prévue en milieu de matinée et de milieu d'après-midi, 1h de déjeuner. Ratio resserré sur celui habituel de Romain (30% théorie, 70% ateliers et code reviews croisées) plutôt que le ~50/50 par défaut de Human Coders.

---

## Jour 1 - Rappels et concepts avancés

| Horaire | Durée | Contenu | Référence programme |
|---|---|---|---|
| 9h00-9h15 | 15 min | Accueil, tour de table, recueil des attentes, objectifs du jour | |
| 9h15-9h50 | 35 min | Théorie express : environnement (npm/yarn/npx/NodeJS/V8), ES6 avancé (promesses, closures, valeurs primitives vs référence, mémoization), bases TypeScript (types, interfaces) | Révisions et rappels |
| 9h50-10h35 | 45 min | **TP1a** : mise en place, exploration et typage des premiers composants du projet fil rouge | Mises en pratique |
| 10h35-10h50 | 15 min | Pause | |
| 10h50-11h35 | 45 min | Théorie : rappels React (JSX, state, props, hooks) + hooks avancés et fonctionnement interne (modèle mental) | Concepts avancés et patterns |
| 11h35-12h30 | 55 min | **TP1b** : refactor du projet fil rouge avec des hooks avancés | Mises en pratique |
| 12h30-13h30 | 1h00 | Déjeuner | |
| 13h30-13h50 | 20 min | Théorie : introduction aux Contextes React | Concepts avancés et patterns |
| 13h50-14h50 | 1h00 | **TP2** : création et utilisation d'un contexte, intégré au fil rouge | Mises en pratique |
| 14h50-15h05 | 15 min | Pause | |
| 15h05-15h20 | 15 min | Théorie : références (refs) | Concepts avancés et patterns |
| 15h20-16h15 | 55 min | **TP3** : utilisation de useRef pour accéder aux fonctionnalités DOM | Mises en pratique |
| 16h15-16h45 | 30 min | Atelier libre / code reviews croisées sur les TP du jour | |
| 16h45-17h00 | 15 min | Synthèse, questions, transition jour 2 | |

**Théorie : 1h55 (~32%), Pratique : 4h05 (~68%)**

---

## Jour 2 - Performance et Tests

| Horaire | Durée | Contenu | Référence programme |
|---|---|---|---|
| 9h00-9h15 | 15 min | Rappel jour 1, objectifs du jour | |
| 9h15-9h45 | 30 min | Théorie : mécanisme de réconciliation, Virtual DOM et implications sur les performances | Performance |
| 9h45-11h00 | 1h15 | **TP4** : Chrome DevTools pour profiler un problème de performance sur le projet fil rouge | Mises en pratique |
| 11h00-11h15 | 15 min | Pause | |
| 11h15-11h45 | 30 min | Théorie : le React Compiler (mémoization automatique) et le mécanisme manuel sous-jacent (`React.memo`, `useMemo`, `useCallback`) | Performance |
| 11h45-12h30 | 45 min | **TP5** : application de la mémoization manuelle (compiler désactivé) pour corriger les problèmes identifiés en TP4 | Mises en pratique |
| 12h30-13h30 | 1h00 | Déjeuner | |
| 13h30-14h00 | 30 min | Théorie : code splitting (Lazy Loading, Suspense API) | Performance |
| 14h00-15h00 | 1h00 | **TP6** : optimisation du chargement d'une page via le code splitting | Mises en pratique |
| 15h00-15h15 | 15 min | Pause | |
| 15h15-15h45 | 30 min | Théorie : stratégie de tests et état de l'art (React Testing Library, Vitest, Playwright), Vitest/RTL et mocking | Tests |
| 15h45-16h45 | 1h00 | **TP7** : test d'un composant et d'un hook React | Mises en pratique |
| 16h45-17h00 | 15 min | Synthèse, introduction rapide à Playwright, transition jour 3 | Tests |

**Théorie : ~2h00 (~33%), Pratique : ~4h00 (~67%)**

---

## Jour 3 - Gestion de l'état, écosystème et modules complémentaires

| Horaire | Durée | Contenu | Référence programme |
|---|---|---|---|
| 9h00-9h15 | 15 min | Objectifs du jour | |
| 9h15-9h45 | 30 min | Théorie : état de l'art sur la gestion d'état (Hooks, Context, state management libraries, API fetching) | Gestion de l'état |
| 9h45-10h15 | 30 min | Théorie : introduction à TanStack Query (queries et mutations) | Gestion de l'état |
| 10h15-10h30 | 15 min | Pause | |
| 10h30-12h30 | 2h00 | **TP8** : récupérer et modifier des données API avec TanStack Query sur le projet fil rouge | Mises en pratique |
| 12h30-13h30 | 1h00 | Déjeuner | |
| 13h30-15h15 | 1h45 | **Créneau modulable** : module(s) bonus selon les attentes du groupe (Tailwind CSS/CSS Modules, gestion d'état globale avec Zustand/Jotai/MobX, react-hook-form/TanStack Form, Next.js App Router, i18n) | Bonus & Options |
| 15h15-15h30 | 15 min | Pause | |
| 15h30-16h30 | 1h00 | Finalisation du projet fil rouge, code reviews croisées | |
| 16h30-17h00 | 30 min | Synthèse générale, bilan, certificat de réussite | |

**Théorie : 1h00 (~17%), Pratique : 4h45 (~83%)**

Le jour 3 penche naturellement plus loin encore vers la pratique : le contenu théorique officiel y est plus léger, et le créneau modulable + la finalisation du fil rouge sont, par nature, entièrement des ateliers.

---

## Bilan sur les 3 jours

| | Théorie | Pratique |
|---|---|---|
| Jour 1 | 1h55 | 4h05 |
| Jour 2 | 2h00 | 4h00 |
| Jour 3 | 1h00 | 4h45 |
| **Total** | **~4h55** | **~12h50** |

Ratio global sur les 3 jours : **≈28% théorie / 72% pratique**, proche du ratio habituel de Romain (30/70).

---

## Alignement avec les objectifs pédagogiques

| Objectif | Où il est couvert |
|---|---|
| Comprendre les concepts avancés de React (Réconciliation, Hooks, Références, Contexts) | Jour 1 (Hooks, Contexts, Refs) + Jour 2 matin (Réconciliation) |
| Être capable de tester un composant React avec Vitest et React Testing Library | Jour 2 après-midi (TP7) |
| Choisir une gestion d'état adéquate en fonction des situations | Jour 3 matin (TP8) |
| Diagnostiquer et corriger un problème de performance grâce à la réconciliation et la mémoization | Jour 2 matin (TP4, TP5) |
| Typer un composant et une application React avec TypeScript | Jour 1 (TP1a) et tout au long du fil rouge, écrit en TypeScript de bout en bout |

---

## Notes

- Version standard pour **3 stagiaires** : à ajuster dès que le niveau du groupe sera confirmé.
- **Effet du petit groupe** : le formateur peut suivre chaque poste de près, les TP avancent plus vite (le TP5 est donc moins serré, le palier 3 peut se faire en atelier), et les code reviews croisées se font à trois, en tournant. Un stagiaire sans extension React DevTools peut se mettre en binôme sans pénaliser le reste du groupe. Le temps gagné peut alimenter le créneau modulable du jour 3.
- Le créneau modulable du jour 3 après-midi reste le principal levier d'ajustement selon les attentes recueillies en amont.
- Projet fil rouge : **Argus**, console de Game Master d'escape game (voir la fiche dédiée).
- **Points de vigilance de timing** : le TP5 (45 min) est serré, le palier 3 (comparer avec le React Compiler) se fait en démonstration si le groupe est en retard. Au jour 3, l'étape 3 du TP8 (détail d'une salle et hooks) est celle où les groupes perdent le plus de temps ; le bonus du TP8 se fait en démonstration.
- **Projets fournis** : un starter par jour (`argus-starter-jour1-tp1`, `argus-starter-jour2-tp4`, `argus-starter-jour3-tp8`) et les solutions pour le formateur (voir la fiche du fil rouge). Prévoir l'installation de Playwright (`npx playwright install chromium`) dès le début du jour 2, avant le TP6 (ses tests e2e en ont besoin).
