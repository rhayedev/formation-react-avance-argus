# React Avancé, jour 3 après-midi : les défis experts

Quatre sujets, chacun poussé jusqu'au niveau expert. Chaque défi est **vérifié par des tests fournis** : ils sont rouges au départ, le défi est réussi quand ils sont verts. Ne modifiez pas les tests : faites-les passer.

| Heure | Bloc | Contenu |
|---|---|---|
| 13h30 | Annonce | slides 21 et 22, installation du starter expert |
| 13h35-14h15 | **Formulaires** | page animée (5 min), TP9 (15 min), défi 1 (15 min), débrief (5 min) |
| 14h15-14h55 | **Internationalisation** | page animée (5 min), TP10 (15 min), défi 2 (15 min), débrief (5 min) |
| 14h55-15h10 | Pause | |
| 15h10-15h50 | **Hooks et conventions** | page « Hooks pas à pas » et slides (10 min), défi 3 (20 min), débrief (10 min) |
| 15h50-16h30 | **IA appliquée à React** | trois slides (5 min), défi 4 (25 min), débrief (10 min) |
| 16h30 | Bilan | |

**Le débrief se fait à distance** : un stagiaire partage son écran et montre sa solution, les autres comparent avec la leur. Les questions de débrief sont en fin de chaque défi.

## Installation

Le **starter expert** remplace le starter du créneau : c'est le même projet (fin du TP8), avec les défis en plus dans `src/expert/`.

```bash
npm install
npm run test:run      # 8 tests verts : le projet de base
npm run test:defis    # les tests des défis, rouges au départ, en mode surveillance
```

Pour ne lancer qu'un défi : `npm run test:defis -- forms` (ou `hooks`). Les TP9 et TP10 se font dans ce même projet, comme prévu dans la fiche du créneau.

---

## Défi 1 : programmer une série d'indices (formulaires, 15 min)

**Contexte.** Le maître du jeu veut préparer à l'avance jusqu'à trois indices, chacun avec un délai : « dans 5 min, envoyer ceci ; dans 12 min, envoyer cela ».

**Fichier** : `src/expert/forms/HintPlanForm.tsx`. **Tests** : `npm run test:defis -- forms` (5 tests).

**Bibliothèque** : react-hook-form ou TanStack Form, au choix. Les tests passent par les rôles et les libellés : ils valent pour les deux.

**Règles.**

- De 1 à 3 lignes. « Retirer » est désactivé quand il ne reste qu'une ligne, « Ajouter un indice » quand il y en a 3.
- Message : 5 à 140 caractères, espaces autour retirés.
- Délai : un nombre entier de minutes, de 1 à 60.
- **Chaque délai doit dépasser celui de l'indice précédent.** L'erreur s'affiche **sous la ligne fautive**.
- À l'envoi, `onSubmit` reçoit le plan nettoyé : `[{ message: "Regardez sous le tapis", delayMinutes: 5 }, …]`, délais en nombres.

**Le contrat d'accessibilité attendu par les tests.**

```tsx
<fieldset>
  <legend>Indice 1</legend>
  <label>Message <input /></label>
  <label>Délai (min) <input type="number" /></label>
  <button type="button">Retirer</button>
  <p role="alert">…</p>  {/* seulement s'il y a une erreur, dans la ligne */}
</fieldset>
<button type="button">Ajouter un indice</button>
<button type="submit">Programmer</button>
```

**Indices, à lire dans l'ordre et seulement si besoin.**

1. Le schéma : `z.object({ hints: z.array(ligne).min(1).max(3) })`. Une règle entre les lignes ne peut pas vivre dans le schéma d'une ligne : une ligne ne connaît pas sa voisine. Elle va sur le tableau, avec `.superRefine((hints, ctx) => …)` et `ctx.addIssue({ code: "custom", path: [i, "delayMinutes"], message })`.
2. Un champ nombre vide vaut `NaN`. `z.number({ error: "Indiquez un délai en minutes." })` le refuse avec un message lisible.
3. react-hook-form : `useFieldArray({ control, name: "hints" })` donne `fields`, `append`, `remove`. Le délai : `register(\`hints.${index}.delayMinutes\`, { valueAsNumber: true })`. L'erreur d'une ligne : `errors.hints?.[index]?.delayMinutes?.message`.
4. TanStack Form : `<form.Field name="hints" mode="array">` donne `pushValue` et `removeValue` ; chaque sous-champ est un `<form.Field name={\`hints[${i}].message\`}>`. Le validateur vérifie sans transformer : reparsez dans `onSubmit` pour obtenir les messages nettoyés.
5. La clé de chaque ligne : avec react-hook-form, `key={field.id}`, comme le demande sa documentation.

**Pour aller plus loin.** Écrire la version avec l'autre bibliothèque, et vérifier que les mêmes tests passent sans les modifier.

**Questions de débrief.**

- Pourquoi la règle « délais croissants » est-elle sur le tableau et pas sur la ligne ?
- Que se passe-t-il pour le délai si on oublie `valueAsNumber` (ou `valueAsNumber` côté TanStack) ?
- Avec react-hook-form, le test « garde chaque saisie sur sa ligne » passe même avec `key={index}`. Pourquoi la documentation impose-t-elle quand même `field.id` ? (Pensez à un state local dans une ligne : la conversation sur les clés d'index du bloc conventions.)

---

## Défi 2 : charger l'anglais à la demande (internationalisation, 15 min)

**Contexte.** Toutes les langues sont aujourd'hui dans le bundle principal, alors que la plupart des utilisateurs n'en verront qu'une. On ne charge l'anglais qu'au premier passage en anglais, et on ajoute des dates relatives (« il y a 2 minutes »).

**Point de départ** : le projet `argus-defi-i18n` (le corrigé du TP10, avec les tests du défi). Si votre TP10 est terminé, vous pouvez aussi copier `src/expert/i18n/`, `vitest.defis.config.ts` et le script `test:defis` dans votre projet.

**Tests** : `npm run test:defis` (6 tests ; 4 rouges au départ, 2 verts qui vérifient que la bascule de langue fonctionne toujours).

**Partie 1 : l'anglais à la demande.**

- Au démarrage, seul le français est chargé.
- `en.ts` n'est plus importé statiquement dans `src/i18n/index.ts`.
- `changeLanguage(lng)` (déjà exporté, à compléter) charge la langue si besoin, puis bascule. Le sélecteur de langue passe par elle.
- Vérification au build : `npm run build` doit afficher un fichier `en-….js` séparé.

**Partie 2 : des dates relatives.** `formatRelativeTime(timestamp, now, lng)` dans `src/i18n/relativeTime.ts` : « maintenant », « il y a 30 secondes », « il y a 2 minutes », « 2 hours ago ».

**Deux tests du TP10 vont casser.** C'est normal : ils supposaient l'anglais déjà chargé. Adaptez-les (passer par `changeLanguage`, comparer les clés à partir des fichiers `fr.ts` et `en.ts`).

**Indices.**

1. `import("./en")` renvoie une promesse du module : `.then((m) => m.en)`.
2. `i18n.hasResourceBundle("en", "translation")` dit si la langue est déjà chargée ; `i18n.addResourceBundle("en", "translation", ressources)` l'ajoute.
3. Un `import type { … } from "./en"` ne compte pas : il disparaît à la compilation.
4. `new Intl.RelativeTimeFormat(lng, { numeric: "auto" })` ; choisir l'unité (heure, minute, seconde) selon l'écart, et passer une valeur **négative** pour le passé.

**Pour aller plus loin.**

- Si l'utilisateur avait choisi l'anglais, l'application démarre en français puis bascule : faire attendre le chargement avant le premier rendu (une promesse exportée par `src/i18n`, attendue dans `main.tsx`).
- Afficher « il y a 2 minutes » dans le fil d'événements, avec l'heure exacte dans l'attribut `title`.

**Questions de débrief.**

- Combien pèse `en-….js` ? Le gain vaut-il la complexité ici ? À partir de quand devient-il intéressant ?
- Que voit l'utilisateur pendant le chargement de la langue ?
- Pourquoi `Intl.RelativeTimeFormat` plutôt qu'une clé de traduction `"il y a {{n}} minutes"` ?

---

## Défi 3 : cinq hooks mal choisis (hooks et conventions, 20 min)

**Contexte.** `RoomInsights` affiche l'analyse d'une salle. Il s'affiche correctement au premier coup d'œil, mais il contient **cinq hooks mal choisis**. Chacun est révélé par un test.

**Fichier** : `src/expert/hooks/RoomInsights.tsx`. **Tests** : `npm run test:defis -- hooks` (5 tests, tous rouges au départ).

**Méthode.** Un test à la fois : lisez son nom, trouvez la ligne en cause, corrigez, passez au suivant. La fiche take away 78 (« Quel hook pour quel besoin ? ») et les slides 40 et 41 sont votre référence.

**Indices, test par test.**

1. « Un seul commit au montage » : une valeur calculable n'a besoin ni de state ni d'effet.
2. « Le titre de l'onglet suit la salle » : l'effet est légitime, ses dépendances non.
3. « Le nom affiché suit la prop » : une prop copiée dans un state ne la suit plus.
4. « Le compteur se met à jour à l'écran » : l'écran doit-il changer quand la valeur change ?
5. « L'estimation n'est recalculée que si les énigmes changent » : on mémoïse ce qu'on transmet. Ici, on n'a pas besoin de la fonction, mais de son résultat.

**Pour aller plus loin.**

- Lancez `npx oxlint src/expert/hooks` sur la version d'origine (`src/expert/ia/RoomInsights.a-relire.tsx` en est une copie). Combien des cinq problèmes l'outil voit-il ? Avec quel niveau de gravité ? Passez `"react-hooks/exhaustive-deps": "error"` dans `.oxlintrc.json` et relancez.
- Écrivez un hook `useOnlineStatus()` avec `useSyncExternalStore`, abonné aux événements `online` et `offline` de `window`. Pourquoi pas `useState` et `useEffect` ?

**Questions de débrief.**

- Lesquels de ces cinq problèmes sont visibles à l'écran, et lesquels ne se voient qu'en mesurant ?
- Lesquels un outil aurait-il trouvés seul ?
- Dans votre code de production, lequel de ces cinq rencontrez-vous le plus ?

---

## Défi 4 : mesurer un relecteur IA (IA appliquée à React, 25 min)

**Contexte.** Vous venez de corriger `RoomInsights` : vous connaissez ses cinq problèmes. Vous êtes donc en position de **noter** un relecteur IA, comme on évalue un modèle : combien de vrais problèmes trouve-t-il, et combien de fausses alertes produit-il ?

**Fichier à faire relire** : `src/expert/ia/RoomInsights.a-relire.tsx`, la version d'origine, sans indice dans les commentaires.

**Le tableau à remplir.**

| Version | Vrais problèmes trouvés (sur 5) | Fausses alertes | Remarques de style | Avec un scénario concret |
|---|---|---|---|---|
| 1. Consigne naïve | | | | |
| 2. Consigne avec grille | | | | |
| 3. Outillage | | | | |

Une « fausse alerte » est un problème signalé qui n'en est pas un, ou qu'on ne peut pas reproduire.

**Version 1 (5 min).** Avec l'assistant de votre choix : « Relis ce composant React et liste ses problèmes. » Notez.

**Version 2 (10 min).** Écrivez une consigne meilleure, puis notez à nouveau. Pistes : une grille (fiche 78), « pas de style », « un scénario concret et reproductible par problème, sinon ne le signale pas », « si tu ne trouves rien, dis-le ».

**Version 3 (10 min), au choix.**

- **Avec Claude Code.** Remettez `src/expert/hooks/RoomInsights.tsx` dans son état d'origine (`git stash` ou copie du fichier `a-relire`). Créez :
  - un sous-agent `.claude/agents/relecteur-hooks.md` (un fichier Markdown avec un en-tête `name`, `description`, `tools`, puis votre consigne de la version 2) ;
  - un hook `Stop` dans `.claude/settings.json` qui lance `npm run test:defis --silent -- --run hooks 1>&2 || exit 2` : tant que les tests sont rouges, l'assistant est renvoyé au travail ;
  - une règle `deny` sur `Edit(./src/expert/**/*.test.tsx)` : il ne peut pas « réussir » en modifiant les tests.

  Demandez-lui de corriger le composant. Notez : a-t-il atteint le vert seul ? En combien de passes ? A-t-il essayé de toucher aux tests ?
- **Sans Claude Code.** Donnez à l'assistant le composant **et** les tests, demandez la correction, lancez les tests vous-même, renvoyez-lui les échecs. Notez le nombre d'allers-retours jusqu'au vert.

**Questions de débrief** (chacun partage son tableau).

- Quelle version a trouvé le plus de vrais problèmes ? Laquelle a produit le moins de fausses alertes ? Est-ce la même ?
- Qu'est-ce qui a le plus changé le résultat : la consigne, ou la vérification automatique ?
- Que mettriez-vous demain dans le CLAUDE.md, un sous-agent ou un hook de votre équipe ?

---

## Fiches take away utiles

| Défi | Fiches |
|---|---|
| 1. Formulaires | 63 à 66 |
| 2. Internationalisation | 67 à 69 |
| 3. Hooks | 75, 78 |
| 4. IA | 70, 71 |
