# React Avancé, jour 3 après-midi : créneau à la carte (fiches de TP)

Quatre sujets choisis par le groupe. **L'après-midi a été refondu (cours à distance)** : le programme minuté et les défis experts sont dans la fiche « défis experts de l'après-midi ».

| Ce que contient cette fiche | Quand |
|---|---|
| TP9 : formulaires | 13h40, 15 min, avant le défi 1 |
| TP10 : internationalisation | 14h20, 15 min, avant le défi 2 |
| TP11 : l'IA appliquée à React | remplacé par le défi 4 ; à refaire après la formation |
| Atelier conventions | remplacé par le défi 3 ; les fiches 72 à 78 restent la référence |

**Point de départ** : le starter expert (`argus-starter-jour3-expert`), qui contient le starter ci-dessous et les défis dans `src/expert/`.

## Point de départ commun

Le starter `argus-starter-jour3-modules` : l'état du projet à la fin du TP8 (TanStack Query, mutations, polling), avec deux différences.

- Les bibliothèques du créneau sont **déjà installées** : `react-hook-form`, `@hookform/resolvers`, `zod`, `@tanstack/react-form`, `i18next`, `react-i18next`.
- `RoomDetail` teste `!room` au lieu de `isError` : une salle déjà chargée reste affichée si un rafraîchissement échoue.

```bash
npm install
npm run dev
npm run test:run   # 8 tests verts au départ
```

Vous préférez continuer sur votre propre projet ? Installez les dépendances :

```bash
npm install react-hook-form @hookform/resolvers zod @tanstack/react-form i18next react-i18next
```

Les TP9 et TP10 sont **indépendants** : faites un commit entre les deux, ou repartez du starter pour le TP10.

---

## TP9 : Un vrai formulaire d'indice

**Durée indicative** : 15 min. Le débrief croisé (étape 4) se fait avec celui du défi expert 1.

Deux bibliothèques, **au choix** : react-hook-form ou TanStack Form. Le schéma zod est le même pour les deux. Il faut au moins une personne sur chaque bibliothèque : le débrief compare les deux versions.

### Contexte

Le `HintForm` actuel ne connaît qu'une règle (« pas vide ») et ignore l'échec de l'envoi. Le maître du jeu veut :

- un message de **5 à 140 caractères** (espaces autour retirés), avec un compteur ;
- choisir l'**énigme visée** (parmi les énigmes non résolues), ou « Indice général » ;
- choisir le **ton** : « Coup de pouce » ou « Direct ». **Un indice direct doit viser une énigme.**
- voir le bouton passer à « Envoi… » pendant l'envoi, et un **message d'erreur** si le serveur refuse, sans perdre son texte.

Le texte envoyé à l'API est construit ainsi : `[Direct · Ouvrir le coffre] Le code est 1234`. Sans ton direct ni énigme, le message part tel quel.

### Consigne

**Étape 1 : le schéma (4 min)**

1. Créer `src/forms/hintSchema.ts` avec un schéma zod pour `message`, `puzzleId` (chaîne vide pour « Indice général ») et `tone` (`"nudge"` ou `"direct"`).
2. Ajouter la règle entre deux champs : un indice direct sans énigme est refusé, **et l'erreur s'affiche sous le champ Énigme**.
3. Exporter deux types déduits du schéma : les valeurs du formulaire et l'indice validé. Pourquoi ne sont-ils pas forcément identiques ?

**Étape 2 : le formulaire (8 min)**

4. Réécrire `HintForm` avec la bibliothèque choisie. Il reçoit maintenant `puzzles` en plus de `onSubmit`.
   - **react-hook-form** : `useForm` avec `resolver: zodResolver(hintSchema)` (import depuis `@hookform/resolvers/zod`), puis `register` sur chaque champ.
   - **TanStack Form** : `useForm` de `@tanstack/react-form` avec `validators: { onSubmit: hintSchema }` (zod est accepté tel quel, sans adaptateur), puis un `<form.Field name="…">` par champ.
5. `onSubmit` doit renvoyer une **promesse** : dans `RoomDetail`, utiliser `mutateAsync` au lieu de `mutate`. Pendant l'attente, le bouton est désactivé.
6. Si la promesse échoue, afficher une erreur globale au formulaire et **garder** le texte saisi. Si elle réussit, vider le formulaire (`reset`).
7. Accessibilité : chaque champ a un label, un champ invalide porte `aria-invalid`, les erreurs sont annoncées (`role="alert"`).
8. Le bouton (« Envoi… ») et le compteur « 23/140 » ne doivent faire re-rendre **qu'eux-mêmes**, pas tout le formulaire.

**Étape 3 : vérifier (3 min)**

9. Adapter `HintForm.test.tsx`. Cas à couvrir au minimum : envoi d'un message nettoyé puis formulaire vidé, message trop court, indice direct sans énigme, erreur du serveur. Les tests passent par les rôles et les textes : ils ne dépendent pas de la bibliothèque choisie.
10. Dans l'application, simuler une panne : ouvrir `http://localhost:5173/api/_chaos?rate=1`, envoyer un indice, puis revenir à `rate=0`.

**Étape 4 : débrief croisé (avec le débrief du défi 1)**

11. Mettre les deux versions côte à côte (la vôtre et celle d'un voisin) et répondre ensemble :
    - champs non contrôlés (`register`) ou contrôlés (`field.state.value`) : qu'est-ce que ça change à l'écriture ?
    - que reçoit votre fonction d'envoi : la sortie du schéma (message nettoyé) ou les valeurs brutes ?
    - où vit l'erreur du serveur ?
    - lequel garderiez-vous sur un projet avec beaucoup de formulaires, et pourquoi ?
12. Si vous avez fini en avance : écrire l'autre version avec le même schéma, et vérifier que **les mêmes tests** passent dessus.

### Résultat attendu

Toutes les règles vivent dans le schéma, le formulaire attend le serveur, une panne ne fait rien perdre, et `npm run test:run` est vert.

### En cas de blocage

Avec react-hook-form :

- Le focus initial ne passe pas en test : `setFocus` est asynchrone, utilisez `waitFor`.
- `useForm<MonType>()` se plaint avec le resolver : laissez TypeScript déduire les types à partir du resolver.
- Le compteur fait tout re-rendre : regardez la différence entre `watch` et `useWatch`.
- L'erreur serveur : `setError("root.server", { message })`, lue dans `errors.root?.server`.

Avec TanStack Form :

- Le message arrive avec ses espaces : le validateur **vérifie** sans **transformer**. Reparsez dans `onSubmit` : `const hint = hintSchema.parse(value)`.
- Les erreurs d'un champ sont des objets : affichez `field.state.meta.errors[0]?.message`.
- Le bouton ne passe pas à « Envoi… » : abonnez-le avec `<form.Subscribe selector={(state) => state.isSubmitting}>`.
- L'erreur serveur n'a pas d'emplacement dédié : un `useState` local dans le composant suffit.
- Rien ne se passe à l'envoi : appelez `form.handleSubmit()` dans le `onSubmit` du `<form>`, après `e.preventDefault()`.

Pour les deux : fiches take away 63 à 66 (la fiche 66 compare les deux bibliothèques).

---

## TP10 : Argus en français et en anglais

**Durée indicative** : 15 min

### Contexte

Argus doit pouvoir être utilisé par une équipe anglophone. Les textes de l'interface sont traduits, les **données** (noms de salles, messages des capteurs) ne le sont pas : elles viennent du serveur.

### Consigne

**Étape 1 : la configuration (5 min)**

1. Créer `src/i18n/fr.ts` (langue de référence) et `src/i18n/en.ts`. Faire en sorte qu'**une clé oubliée ou en trop dans `en.ts` soit une erreur de compilation**.
2. Créer `src/i18n/index.ts` : initialiser i18next avec react-i18next, le français par défaut, et la langue choisie retenue d'une visite à l'autre.
3. Importer la configuration dans `main.tsx` **et** dans `src/test/setup.ts`.
4. Typer les clés : `t("room.puzle")` (faute de frappe) doit être une erreur de compilation.

**Étape 2 : traduire (7 min)**

5. Traduire l'en-tête, les onglets, `RoomCard`, `PuzzleList`, `EventFeed` et `HintForm`.
6. Remplacer « énigme(s) » et « événement(s) » par de **vrais pluriels**. Que doit afficher une salle sans événement en français ? En anglais ?
7. L'heure des événements doit suivre la langue de l'interface (14:05:12 ou 2:05:12 PM), pas celle du navigateur.
8. Ajouter un sélecteur de langue dans l'en-tête. L'attribut `lang` de la page doit suivre.

**Étape 3 : vérifier (3 min)**

9. Lancer `npm run test:run` : un test casse. Pourquoi, et que faut-il en conclure sur ce test ?
10. Écrire un test qui change de langue et vérifie un pluriel anglais.

**Bonus**

11. Traduire `StatsView` et `DebugView`.
12. Afficher l'heure relative (« il y a 2 min », « 2 minutes ago ») avec `Intl.RelativeTimeFormat`.

### Résultat attendu

L'interface bascule entre les deux langues sans rechargement, les pluriels sont justes dans les deux, et le compilateur empêche une clé manquante.

### En cas de blocage

- `t` renvoie la clé au lieu du texte : la configuration n'est pas importée (dans l'application ou dans les tests).
- Les pluriels : i18next choisit le suffixe `_one` ou `_other` avec `Intl.PluralRules`, à partir de l'option `count`.
- Une phrase composée de deux traductions collées : traduisez la phrase entière, ponctuation comprise.
- Fiches take away 67 à 69.

---

## TP11 : L'IA appliquée à React

> **Cet après-midi, ce TP est remplacé par le défi expert 4** (mesurer un relecteur IA). Il reste disponible pour s'entraîner après la formation.

**Durée indicative** : 20 min, débrief compris. Avec l'assistant de votre choix (Claude dans le navigateur, Claude Code, ou un autre).

### Contexte

Un assistant produit vite du code plausible. Ce TP ne mesure pas sa vitesse : il mesure **votre capacité à vérifier** ce qu'il produit.

### Consigne

**Exercice A : faire écrire des tests, puis les juger (8 min)**

1. Demandez à l'assistant d'écrire les tests de `src/hooks/useCountdown.ts`. Donnez-lui le fichier, et dites-lui ce qu'il ne peut pas deviner : Vitest, React Testing Library, timers simulés.
2. Lancez les tests. Puis appliquez **les mutants** ci-dessous, un par un : les tests générés les détectent-ils ?
   - supprimer le `clearTimeout` du nettoyage ;
   - remplacer `secondsLeft <= 0` par `secondsLeft === 0`.
3. Notez sur la grille : les tests vérifient-ils un comportement visible ou des détails d'implémentation ? Utilisent-ils `act` correctement ? Quels cas manquent ?

**Exercice B : faire relire, puis contre-relire (7 min)**

4. Donnez à l'assistant le fichier `RoomDetail.a-relire.tsx` (fourni par le formateur) avec cette consigne : « Relis ce composant. Signale uniquement les problèmes de correction, pas de style. Pour chaque problème, donne un scénario concret qui le déclenche. »
5. Comparez sa réponse avec votre propre lecture. A-t-il trouvé le vrai problème ? A-t-il inventé des problèmes ? Pouvez-vous **reproduire** chaque scénario qu'il propose ?

**Exercice C (avec Claude Code, en démonstration ou en autonomie)**

6. Écrire un `CLAUDE.md` de cinq à dix lignes pour Argus : uniquement ce que l'outil ne peut pas trouver en lisant le code. Comparer avec ce que propose `/init`.

### Résultat attendu

Un avis argumenté, écrit en trois lignes, pour chaque exercice : ce que l'assistant a bien fait, ce qu'il a raté, et comment vous l'avez su.

### En cas de blocage

- Les tests générés passent sur tous les mutants : c'est un résultat, pas un échec. Écrivez le test qui manque.
- Fiches take away 70 et 71.

---

## Atelier : bonnes pratiques et conventions

> **Cet après-midi, cet atelier est remplacé par le défi expert 3** (cinq hooks mal choisis). La grille reste utile pour relire du code dans votre équipe.

**Durée indicative** : 15 min, puis à appliquer lors d'une relecture de code.

1. Lire les fiches take away 72 à 78 (conventions, organisation, conception de composants, state et effets, TypeScript, robustesse, quel hook pour quel besoin) et choisir **une** bonne pratique que votre équipe n'applique pas encore, avec sa raison d'être.
2. Lors d'une relecture de code (celle d'un collègue, ou le code d'un autre stagiaire), relever **trois écarts** à la grille, chacun avec la ligne concernée et la correction proposée.
3. Pour chaque écart, dire si la règle pourrait être **vérifiée par un outil** (TypeScript, oxlint, un test) plutôt que par une relecture.
