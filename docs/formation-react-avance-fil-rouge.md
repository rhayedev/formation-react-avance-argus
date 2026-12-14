# Fil rouge : "Argus", console de Game Master d'escape game

## Pitch

Une salle de contrôle façon poste de pilotage, pour un maître du jeu qui supervise plusieurs salles d'escape game en simultané pendant une session commerciale : minuteurs, indices envoyés en direct, capteurs de progression, énigmes à valider.

Le nom de code "Argus" fait référence au géant mythologique aux cent yeux, qui voit tout à la fois : une métaphore directe pour un poste de supervision qui garde un œil sur plusieurs salles en simultané.

Le projet est écrit en TypeScript de bout en bout (starters compris), cohérent avec la formation dispensée en TypeScript.

## Univers et vocabulaire du domaine

- **Salle** : une room d'escape game en cours (ex. *Le Tombeau Maudit*, *Le Vaisseau Fantôme*), avec un minuteur, une liste d'énigmes et un fil d'événements.
- **Énigme** : statut verrouillée ou résolue.
- **Indice** : message envoyé par le MJ à l'équipe, horodaté, ajouté au fil d'événements.
- **Événement** : trace d'un capteur (porte ouverte, code entré, cadenas ouvert) ou d'un indice envoyé.

Ce vocabulaire donne un terrain naturel pour illustrer chaque notion du programme sans retomber sur une liste de produits ou de fiches génériques.

## Projets fournis

Un starter par grande étape, pour que tout le groupe reparte de la même base, plus les solutions pour le formateur. Tous ont été installés et exécutés depuis le zip dans un environnement vierge.

| Archive | Contenu | Public |
|---|---|---|
| `argus-starter-jour1-tp1.zip` | Départ du jour 1 : 5 salles en dur, typage absent sur deux composants (le type-check échoue), minuteur et énigmes écrits en dur dans `RoomDetail`, prop drilling, pas de scroll ni de focus | stagiaires |
| `argus-solution-jour1-formateur.zip` | État après TP1a, TP1b, TP2, TP3 | formateur |
| `argus-starter-jour2-tp4.zip` | Départ du jour 2 : jour 1 corrigé, simulateur de capteurs, calcul coûteux, vues Statistiques et Debug, outillage de test et du React Compiler installé mais désactivé | stagiaires |
| `argus-starter-jour3-tp8.zip` | Départ du jour 3 : jour 2 corrigé (mémoization, code splitting, tests), plus une API mock et TanStack Query installé mais non branché | stagiaires |
| `argus-solution-complete-formateur.zip` | État final après le TP8 | formateur |

---

## Jour 1 : Rappels et concepts avancés

**Starter** : `argus-starter-jour1-tp1`.

- **TP1a** (setup et typage) : prise en main du starter, puis typage de `RoomHeader` et `HintForm` (interface de props, typage des event handlers). Le type-check passe de 5 erreurs à 0.
- **TP1b** (hooks avancés) : extraction de `useCountdown` (`useEffect` et `useEffectEvent`, cleanup propre) et `usePuzzles` depuis `RoomDetail`. Terrain pour le modèle mental des hooks (closures, dépendances, cleanup) et pour la règle "ne pas stocker ce qui peut se calculer".
- **TP2** (Context) : `GameSessionContext` (salle sélectionnée, thème) pour supprimer le prop drilling à travers `Dashboard`, `Sidebar` et `RoomList`.
- **TP3** (refs) : défilement automatique du fil d'événements vers le bas à chaque nouvel événement, et focus automatique du champ d'indice au montage.

---

## Jour 2 : Performance et tests

**Starter** : `argus-starter-jour2-tp4`. Un simulateur de capteurs ajoute un événement à une salle choisie au hasard toutes les 1,5 secondes, ce qui provoque volontairement des problèmes de performance mesurables. Le paramètre d'URL `?rooms=20` affiche 20 salles pour amplifier l'effet.

- **TP4** (profiling) : `console.count`, Profiler de React DevTools et onglet Performance de Chrome, pour diagnostiquer quatre problèmes (cascade de rendus dans la liste, valeur de Context instable, calcul coûteux répété, panneau de détail re-rendu chaque seconde).
- **TP5** (mémoization manuelle, React Compiler désactivé sur le starter) : `React.memo`, `useMemo`, `useCallback`, composant pur. Le palier 3 réactive le compiler et compare. Le temps de 45 minutes est **serré** : le palier 3 se fait en démonstration si le groupe est en retard.
- **TP6** (code splitting) : trois onglets (Supervision, Statistiques avec graphiques recharts, Debug capteurs). Les deux derniers sont chargés avec `React.lazy`, `Suspense` et une `ErrorBoundary`. Bundle de 617 kB ramené à 202 kB.
- **TP7** (tests) : configuration de Vitest et React Testing Library, tests de `HintForm` (soumission, champ vidé, focus), de `useCountdown` (minuteur, expiration, faux timers) et de `RoomCard` (avec `vi.mock`), puis introduction à Playwright avec une spec de bout en bout.

---

## Jour 3 : Gestion de l'état et écosystème

**Starter** : `argus-starter-jour3-tp8`, qui embarque une **API mock** branchée sur le serveur Vite (aucun second processus), avec latence artificielle, simulateur de capteurs côté serveur et mode d'échec (`/api/_chaos`) :

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/rooms`, `/api/rooms/:id` | lire les salles |
| POST | `/api/rooms/:id/hints` | envoyer un indice |
| PATCH | `/api/rooms/:id/puzzles/:puzzleId` | changer le statut d'une énigme |
| GET | `/api/_chaos?rate=…`, `/api/_reset` | faire échouer les écritures, tout remettre à zéro |

- **TP8** (TanStack Query) : remplacer l'état local et le simulateur par `useQuery` (chargement, erreur, rafraîchissement toutes les 3 s, `queryOptions`), `useMutation` avec invalidation par préfixe pour l'envoi d'indice, et mise à jour optimiste avec retour arrière pour la résolution d'une énigme. Critère d'acceptation automatique : `e2e/tp8.spec.ts` (3 tests rouges et 1 vert au départ, 4 verts à la fin).
- **Créneau modulable (bonus)** : contenu à choisir selon les attentes du groupe, non préparé à l'avance. Pistes pour Argus : Tailwind CSS pour donner à chaque salle une identité visuelle, react-hook-form pour un formulaire "créer une nouvelle salle", Zustand comme alternative à Context pour l'état des capteurs en temps réel.
- **Finalisation** : au choix du groupe, par exemple une vue "bilan de session" (temps moyen par salle, nombre d'indices envoyés, taux de réussite des énigmes) calculée à partir des données de l'API.

---

## Pourquoi ce choix fonctionne pédagogiquement

- Beaucoup de données qui bougent en continu : terrain naturel pour la mémoization et le profiling.
- Plusieurs "vues" indépendantes : code splitting qui a un vrai sens fonctionnel, pas artificiel.
- État partagé (salle sélectionnée, thème) : Context justifié plutôt que plaqué.
- Éléments d'interface à piloter directement (scroll, focus) : refs qui répondent à un vrai besoin d'ergonomie.
- Logique métier isolable et déterministe (`useCountdown`, `HintForm`) : cas de tests clairs et enseignables.
- Une API mock avec lecture et écriture (indices, résolution d'énigmes) et un mode d'échec : TanStack Query testé sur queries, mutations et retour arrière, pas juste sur un GET.
- Composants typés de bout en bout dès le starter, avec un typage volontairement absent à corriger en TP1a : pratique concrète du typage plutôt qu'un exercice isolé.
