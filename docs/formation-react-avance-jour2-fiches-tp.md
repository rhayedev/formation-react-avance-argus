# Formation React Avancé : Jour 2
## Fiches TP

Document remis aux stagiaires. Chaque TP indique un point de départ, une consigne, un résultat attendu, et des indices sous forme de renvoi vers la fiche de cours complet du jour 2 en cas de blocage.

**Point de départ commun.** Tous les TP du jour 2 s'appuient sur le starter `argus-starter-jour2-tp4` : c'est le projet Argus après les corrections du jour 1, étendu à plusieurs salles. Il est fourni pour que tout le groupe reparte de la même base.

```bash
unzip argus-starter-jour2-tp4.zip && cd argus-starter-jour2-tp4
npm install
npx playwright install chromium    # une seule fois, à faire dès le début de la journée (les tests du TP6 en ont besoin)
npm run dev
```

Le README du starter décrit les scripts disponibles. Les lignes `console.count(...)` présentes dans les composants sont des témoins à conserver jusqu'à la fin du TP5.

---

## TP4 : Diagnostiquer un problème de performance

**Durée indicative** : 1h15

### Point de départ

Le starter affiche une console de supervision avec plusieurs salles. Un simulateur de capteurs ajoute un événement à une salle choisie au hasard toutes les 1,5 secondes. Le paramètre d'URL `?rooms=20` affiche 20 salles au lieu de 5, pour rendre les problèmes mesurables.

Cette séance sert uniquement à **diagnostiquer**. Ne corrigez rien dans le code : les corrections sont l'objet du TP5.

### Consigne

**Partie A : observer (15 min)**

1. Ouvrir `http://localhost:5173/?rooms=20` avec la console du navigateur ouverte.
2. Laisser tourner **8 secondes** (pas davantage : les chiffres de référence sont pris à 8 s). Pour chaque tick du simulateur, relever combien de compteurs `Render RoomCard: ...` s'incrémentent, et combien de salles ont réellement reçu un événement (le nombre affiché dans chaque carte).
3. Cliquer sur une salle pour ouvrir son détail. Observer pendant 5 secondes les compteurs `Render EventFeed` et `Render PuzzleList`.

**Partie B : Profiler React (30 min)**

4. Installer l'extension React Developer Tools si ce n'est pas fait. Dans l'onglet **Profiler**, ouvrir les réglages et cocher **Record why each component rendered while profiling**.
5. Sans salle sélectionnée, enregistrer 15 secondes. Dans la vue **Ranked**, identifier les composants les plus coûteux d'un commit. Choisir une carte de salle qui n'a reçu aucun événement et relever la raison de son rendu.
6. Sélectionner une salle, enregistrer 10 secondes. Identifier tous les composants du panneau de détail qui rendent à chaque seconde et la raison affichée.
7. Dans l'onglet **Components**, activer **Highlight updates when components render** et observer visuellement ce qui clignote.

**Partie C : Chrome Performance (15 min)**

8. Dans Chrome DevTools, onglet **Performance**, régler **CPU : 4x slowdown**. Enregistrer 10 secondes avec `?rooms=20`.
9. Repérer les **Long tasks** (coin rouge) sur le thread **Main**. Sélectionner une tâche longue, ouvrir **Bottom-Up** et identifier la fonction applicative qui concentre le plus de temps.

**Partie D : diagnostic (15 min)**

10. Compléter le tableau ci-dessous (livrable à montrer au formateur), avec **au moins trois problèmes** distincts.

| Problème observé | Preuve (outil et valeur mesurée) | Cause | Piste de correction pour le TP5 |
|---|---|---|---|
| | | | |

### Résultat attendu

Un tableau de diagnostic où chaque ligne s'appuie sur une **mesure** (compteur, durée de commit, raison du rendu, tâche longue) et non sur une intuition, avec une cause identifiée et une piste de correction.

### En cas de blocage

- Ce qui déclenche un re-render d'un composant → fiche de cours, §1.4
- Pourquoi mesurer avant d'optimiser → fiche de cours, §1.5
- Utiliser `console.count`, le Profiler React et l'onglet Performance de Chrome, lire "Why did this render?" → fiche de cours, §1.6
- Rendre un contexte instable en cause d'un rendu → fiche de cours, §2.8

---

## TP5 : Corriger par la mémoization (compiler désactivé)

**Durée indicative** : 45 min

### Point de départ

Votre projet du TP4, avec le diagnostic en main. Le React Compiler est **désactivé** dans ce starter, c'est voulu : il rend le mécanisme manuel observable (fiche de cours, §2.2).

### Consigne

**Palier 1 : la liste des salles (indispensable)**

1. Envelopper `RoomCard` dans `React.memo`. Relancer et comparer les compteurs `Render RoomCard` avec ceux du TP4. Le résultat est-il celui attendu ? Utiliser le Profiler (**Why did this render?**) pour comprendre pourquoi.
2. Corriger la cause que vous avez identifiée à l'étape 1 dans le fichier du contexte (`GameSessionContext.tsx` dans le starter, le nom peut différer dans votre projet).
3. Faire de `RoomCard` un composant pur : il ne consomme plus le contexte, il reçoit `isSelected` et `onSelect` en props, et c'est `RoomList` qui lit le contexte. Vérifier deux choses : le compteur d'une carte ne s'incrémente plus que lorsque **sa** salle reçoit un événement, et **cliquer sur une autre salle** ne fait rendre que deux cartes (celle qui perd la sélection et celle qui la gagne). Avant cette étape, un changement de sélection faisait rendre toutes les cartes.

**Palier 2 : calcul et panneau de détail**

4. `RoomCard` appelle `estimateCompletion`, un calcul volontairement lent. Le mémoïser avec `useMemo`, en choisissant avec soin la dépendance. Vérifier avec le compteur `estimateCompletion (calcul coûteux)`.
5. Dans le panneau de détail, faire en sorte que `EventFeed`, `PuzzleList`, `ProgressBar` et `HintForm` ne se re-rendent plus à chaque seconde du minuteur. Les fonctions passées en props doivent être stabilisées.

> **À savoir.** Dans ce starter, les événements du simulateur ne font jamais avancer les énigmes, et une énigme résolue à la main ne change que le panneau de détail : « Fin estimée » et « Énigmes résolues » ne changent donc jamais à l'écran. C'est normal. Seuls les compteurs de rendu de la console servent de témoin.

**Palier 3 : comparer avec le compiler (si le temps le permet, sinon en démonstration)**

Avant de commencer, faire un commit ou une copie du projet : il faudra revenir à cet état à l'étape 8.

6. Activer le React Compiler en modifiant `vite.config.ts` (le plugin est déjà installé) :

```ts
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```

7. Retirer vos `useMemo` et `useCallback` manuels (en gardant les `React.memo`) et comparer les compteurs. Qu'est-ce que le compiler a remplacé ? Qu'est-ce qui reste utile à la main ?
8. **Remettre le projet en état avant de continuer** : désactiver le compiler (restaurer `plugins: [react()]` dans `vite.config.ts`) et remettre la mémoïsation manuelle (`memo`, `useMemo`, `useCallback`) de la fin du palier 2. Le jour 3 repart de cet état : un projet laissé avec le compiler activé et sans `useMemo` ne donnera pas les mêmes compteurs.

### Résultat attendu

- Seules les cartes concernées se re-rendent à chaque événement capteur.
- Le calcul `estimateCompletion` n'est plus refait à chaque rendu.
- Le panneau de détail ne se re-rend plus chaque seconde, hormis l'en-tête qui affiche le temps.
- Un petit relevé avant/après des compteurs, à montrer au formateur.

### En cas de blocage

- Ce que fait `React.memo` et ce qu'il compare → fiche de cours, §2.3
- Choisir la bonne dépendance de `useMemo` → fiche de cours, §2.4
- Stabiliser une fonction avec `useCallback` → fiche de cours, §2.5
- Composant pur, quand la mémoization est inutile → fiche de cours, §2.6
- `memo` sans effet à cause d'un callback inline → fiche de cours, §2.7
- `memo` sans effet à cause du contexte → fiche de cours, §2.8
- Ce que fait le compiler et ses limites → fiche de cours, §2.1 et §2.2

---

## TP6 : Optimiser le chargement par le code splitting

**Durée indicative** : 1h00

### Point de départ

Votre projet à l'issue du TP5. La console propose trois vues : Supervision, Statistiques et Debug capteurs. Les deux dernières sont importées statiquement dans `Console.tsx`, donc téléchargées dès le chargement de la page, même si l'utilisateur ne les ouvre jamais. La vue Statistiques embarque `recharts`.

### Consigne

1. Lancer `npm run build` et noter la taille du fichier JavaScript principal ainsi que l'avertissement éventuel sur la taille des fichiers.
2. Dans `Console.tsx`, charger `StatsView` et `DebugView` à la demande avec `lazy`, et entourer leur affichage d'un `Suspense` avec un fallback.
3. Gérer l'échec de chargement : entourer le `Suspense` d'un `ErrorBoundary` (la librairie `react-error-boundary` est déjà installée) avec un message de repli. Faire en sorte que l'erreur d'une vue n'empêche pas d'ouvrir les autres.
4. Relancer `npm run build` : noter les nouveaux fichiers produits et la nouvelle taille du fichier principal.
5. Dans l'onglet **Network** de Chrome DevTools, vérifier que le fichier de la vue Statistiques n'est demandé qu'au premier clic sur l'onglet. Passer la limitation réseau sur **Slow 4G** pour voir le fallback s'afficher.
6. Simuler un échec : faire bloquer la requête du fichier de la vue (clic droit sur la requête, **Block request URL**), recliquer sur l'onglet et vérifier que le message d'erreur s'affiche sans faire planter le reste de l'application.
7. Valider avec les tests d'acceptation fournis : `npm run e2e`. Les deux tests de `e2e/code-splitting.spec.ts` échouent au départ et doivent passer une fois le découpage correct.

**Bonus.** Précharger la vue Statistiques quand la souris survole l'onglet, pour que le chargement soit déjà terminé au clic.

### Résultat attendu

Un fichier principal nettement plus léger, deux fichiers supplémentaires chargés à la demande, un fallback visible pendant le chargement et un message d'erreur propre en cas d'échec.

### En cas de blocage

- `lazy` et l'export par défaut, `Suspense` → fiche de cours, §3.2
- Où découper (route ou fonctionnalité) → fiche de cours, §3.3
- Gérer le fallback et l'erreur de chargement → fiche de cours, §3.4
- Lancer les tests Playwright → fiche de cours, §4.6

---

## TP7 : Tester un composant et un hook

**Durée indicative** : 1h00, puis environ 15 minutes de synthèse et d'introduction à Playwright en fin de journée

### Point de départ

Votre projet à l'issue du TP6. Vitest, React Testing Library, `jest-dom` et `jsdom` sont installés mais **non configurés**.

### Consigne

**Étape 0 : configuration (10 min)**

1. Configurer Vitest dans `vite.config.ts` (bloc `test`, environnement `jsdom`, `include` limité à `src/**/*.test.{ts,tsx}` : sinon Vitest essaie aussi de lancer les tests Playwright du dossier `e2e/` et échoue) et créer le fichier de setup qui charge `jest-dom` et nettoie le DOM entre deux tests. Vérifier avec `npm run test:run`. **Attention** : tant qu'aucun fichier de test n'existe, Vitest peut sortir en erreur avec « No test files found ». C'est normal, le message disparaît dès que le premier test est écrit (étape 1). Toute autre erreur vient de la configuration. Utilisez `npm run test:run` (une exécution) plutôt que `npm test` (mode watch) pour vérifier.

**Étape 1 : tester un composant (20 min)**

2. Écrire `HintForm.test.tsx`. Cas à couvrir :
   - saisir un message puis cliquer sur "Envoyer" appelle `onSubmit` avec le message, et vide le champ ;
   - un message vide ou fait uniquement d'espaces n'appelle pas `onSubmit` ;
   - le champ reçoit le focus au montage.

**Étape 2 : tester un hook (20 min)**

3. Écrire `useCountdown.test.ts` avec des timers simulés. Cas à couvrir :
   - le compteur décroît d'une seconde à chaque seconde et `onExpire` est appelé une fois à 0 ;
   - le compteur ne descend pas sous 0 et `onExpire` n'est appelé qu'une seule fois ;
   - si le callback `onExpire` change entre deux rendus, c'est le dernier qui est appelé.

**Étape 3 : isoler une dépendance (10 min, si le temps le permet)**

4. Écrire `RoomCard.test.tsx` en remplaçant `estimateCompletion` (lent) par `vi.mock`. Vérifier l'affichage et que le clic appelle `onSelect` avec l'identifiant de la salle.

**Vérifier que vos tests servent à quelque chose**

5. Casser volontairement le code testé (par exemple décrémenter de 2 au lieu de 1 dans `useCountdown`) : au moins un test doit échouer. Restaurer ensuite le code.

**Introduction à Playwright (démonstration guidée, dans le dernier créneau de la journée)**

6. Lancer `npm run e2e` et observer le rapport. Avec le formateur, écrire un test de bout en bout : sélectionner une salle, marquer une énigme comme résolue et vérifier que la barre de progression passe à 33 %.

### Résultat attendu

`npm run test:run` est vert, chaque test vérifie un comportement visible (et non un détail d'implémentation), et casser le code fait bien échouer un test.

### En cas de blocage

- Structure d'un test, matchers, `vi.fn` → fiche de cours, §4.2
- Interroger le DOM comme un utilisateur (`getByRole`, `userEvent`) → fiche de cours, §4.3 et §4.4
- `renderHook`, `act`, timers simulés → fiche de cours, §4.5
- Configurer Vitest et RTL → fiche de cours, §4.7
- `vi.mock` → fiche de cours, §4.8
- Playwright → fiche de cours, §4.6
