Tu es lancé à la racine de la solution du jour 1 du projet Argus (formation "React Avancé", TypeScript, React 19.2). C'est le dossier formateur : il contient la correction des TP1a, TP1b, TP2 et TP3. Ta mission : annoter les fichiers avec des commentaires pédagogiques que le formateur (Romain) utilisera à l'écran pour débriefer chaque TP avec 3 stagiaires. Tu ne changes aucun comportement.

## Public et usage

- Les stagiaires sont des développeurs expérimentés (architecte backend, dev front React/Next de 8 ans, DA et dev PHP/React). Ils connaissent le JavaScript. Ils ne sont pas débutants, ne leur explique pas ce qu'est une variable.
- Les commentaires servent de fil conducteur pendant le débrief : le formateur ouvre le fichier, descend de repère en repère, et les stagiaires lisent. Ils doivent donc être courts, précis et centrés sur le POURQUOI, pas sur le quoi.
- Ces fichiers ne sont jamais donnés aux stagiaires (c'est la correction). Tu peux donc nommer les erreurs fréquentes et les écarts avec les solutions naïves.

## Périmètre : fichiers et TP concernés

Commence par lister `src/` pour confirmer l'arborescence, puis annote :

- TP1a : `src/components/RoomHeader.tsx`, `src/components/HintForm.tsx`
- TP1b : `src/components/RoomDetail.tsx`, `src/hooks/useCountdown.ts`, `src/hooks/usePuzzles.ts`
- TP2 : `src/context/GameSessionContext.tsx`, `src/App.tsx`, `src/components/Dashboard.tsx`, `src/components/Sidebar.tsx`, `src/components/RoomList.tsx`, `src/components/RoomCard.tsx`
- TP3 : `src/components/EventFeed.tsx`, `src/components/HintForm.tsx` (focus)

Ne touche pas aux autres fichiers (`types.ts`, `mockRooms.ts`, CSS, config, `package.json`, `package-lock.json`, `README.md`, `.oxlintrc.json`). `ProgressBar.tsx` et `PuzzleList.tsx` : seulement un en-tête si utile. Si un fichier de la liste n'existe pas, signale-le et passe au suivant.

## Sources de vérité (à lire avant d'écrire)

Le cours est dans le dossier parent du dépôt si tu es dans un clone (`docs/`), sinon dans les fichiers que le formateur te donne :

- `formation-react-avance-jour1-cours-complet.md` : les paragraphes numérotés (§1.3 closures, §3.5 hooks personnalisés, §4.2 contexte, §5.3 refs, etc.) sont à citer tels quels.
- `formation-react-avance-jour1-corrections-tp.md` : les erreurs fréquentes de chaque TP.
- `formation-react-avance-jour1-notes-intervenant.md` : ce que le formateur veut faire remarquer.

Si ces fichiers ne sont pas accessibles, travaille à partir du code seul et dis-le dans ton rapport.

## Format des commentaires

1. **En-tête de fichier** (bloc `/** ... */` en haut), 4 à 8 lignes :
   - rôle du fichier dans Argus ;
   - TP concerné (TP1a, TP1b, TP2, TP3) ;
   - concepts illustrés ;
   - renvoi au cours (`Cours jour 1, §3.5`).
2. **Repères de débrief** dans le code : un commentaire par point clé, préfixé par `// DEBRIEF TPx :` (par exemple `// DEBRIEF TP1b : ...`). Ce préfixe unique permet au formateur de les retrouver par recherche et de les supprimer en une commande si besoin. Entre 4 et 10 repères par fichier, jamais un par ligne. Les lignes évidentes ne sont pas commentées.
3. Chaque repère répond à l'une de ces questions :
   - Pourquoi ce choix plutôt qu'une alternative naïve ?
   - Quelle est l'erreur fréquente que les stagiaires ont probablement faite ici, et ce qu'elle provoque ?
   - Quel concept du cours est illustré à cet endroit (avec le § du cours) ?
   - Que faut-il montrer ou démontrer au débrief (une question à poser, une manipulation à faire dans le navigateur) ?
4. Une phrase ou deux au maximum par repère. Pour un point qui demande plus, écris un bloc de 3 à 4 lignes, jamais un paragraphe.
5. Pour les questions à poser au groupe, utilise `// DEBRIEF TPx (question) : ...` avec la réponse attendue sur la ligne suivante.

## Points à faire ressortir (au minimum)

TP1a :
- `RoomHeader` : composant pur, props typées par `interface`, pas de `React.FC`, pas de `defaultProps` (supprimé en React 19).
- `HintForm` : `React.SubmitEvent<HTMLFormElement>` (et pourquoi pas `React.FormEvent`, marqué déprécié dans les types installés), `e.preventDefault()`, garde `if (!message.trim()) return;`, state contrôlé.

TP1b :
- `useCountdown` : `useEffectEvent` pour lire le dernier `onExpire` sans le mettre en dépendance (closure périmée, §1.3), `setTimeout` rearmé après chaque rendu plutôt que `setInterval`, cleanup obligatoire. Mentionne le pattern historique `useRef` réassigné à chaque rendu (à reconnaître dans du code existant).
- `usePuzzles` : mise à jour fonctionnelle de `setPuzzles` (`prev => ...`), nouvelle référence plutôt que mutation (§1.2), garde de division par zéro pour `progress`, `progress` est une valeur DÉRIVÉE (calculée, pas stockée dans un second state).
- `RoomDetail` : composition des deux hooks, hooks appelés tous en haut du composant avant tout `return` conditionnel (règles des hooks, §3.2).

TP2 :
- `GameSessionContext` : `createContext<... | null>(null)`, hook `useGameSession` avec garde qui lève une erreur explicite, syntaxe React 19 `<Ctx value>`, state dans le provider.
- Le contexte comme canal de diffusion, pas comme outil de state.
- Dans `App`, `Dashboard`, `Sidebar`, `RoomList`, `RoomCard` : repérer ce qui disparaît du prop drilling, et signaler qu'on a volontairement ici une `value` NON stabilisée (noter : "sera mesuré au jour 2 avec le Profiler, TP5, §2.8 du cours jour 2") SI c'est effectivement le cas dans le code. Ne corrige pas le code pour le rendre meilleur : décris ce qui est.
- Un `setSelectedRoomId` passé directement est de référence stable : pas besoin de `useCallback` dessus.

TP3 :
- `EventFeed` : sentinelle vide en bas de liste, `scrollIntoView({ behavior: "smooth", block: "nearest" })` (et ce que provoquerait `block: "start"` : toute la page défile), dépendance `[events.length]` plutôt que `[events]`, ref typée `useRef<HTMLDivElement>(null)`, ref lue dans un effet seulement.
- `HintForm` (focus) : `useRef<HTMLInputElement>(null)`, `inputRef.current?.focus()` dans un `useEffect` au montage (le nœud n'existe qu'après le rendu).

## Règles strictes

1. **Aucun changement de comportement.** Tu n'ajoutes, ne supprimes, ne renommes ni ne reformates aucune ligne de code. Seuls les commentaires sont ajoutés. Si tu vois un bug ou une amélioration, ne la corrige pas : note-la dans ton rapport final.
2. **Pas de tiret cadratin (le long tiret, U+2014)** dans les commentaires, ni nulle part ailleurs. Utilise un point, une virgule, deux-points ou reformule. Vérifie avec `grep -rnP "\x{2014}" src/`.
3. **Français**, ton direct, vocabulaire du cours (mêmes termes que dans `cours-complet.md`).
4. **Pas d'emoji** dans le code.
5. **N'invente aucun fait.** N'écris pas de chiffre de mesure, de nom d'API ou de comportement de React dont tu n'es pas certain. Les chiffres de performance appartiennent au jour 2 : ne les cite pas ici.
6. Ne modifie pas `package.json`, le lockfile, ni la configuration. Ne désactive aucune règle de lint. Ne fais aucun commit, aucun push, aucune installation de paquet autre que `npm ci` si `node_modules` manque.
7. Garde les commentaires lisibles à l'écran : lignes de 100 caractères maximum.

## Vérifications obligatoires (ne déclare pas "terminé" avant)

1. Sauvegarde l'état initial : si ce n'est pas un dépôt git, fais `cp -r . ../jour1-avant-annotations` (hors du dossier) avant de commencer.
2. `npm run type-check` passe.
3. `npm run lint` ne produit aucun nouvel avertissement par rapport à l'état initial (relève-le avant de commencer).
4. **Preuve que seuls des commentaires ont changé** : lance `npm run build` sur la version initiale et sur la version annotée, puis compare le contenu des fichiers JS produits dans `dist/assets/`. Les noms hashés et le contenu doivent être identiques (les commentaires disparaissent à la compilation). Si ce n'est pas le cas, trouve et annule la modification de code.
5. `git diff` (ou `diff -r`) : toutes les lignes ajoutées sont des commentaires, aucune ligne de code supprimée ou modifiée.
6. `grep -rnP "\x{2014}" src/` ne renvoie rien. `grep -rn "DEBRIEF" src/ | wc -l` donne le nombre de repères.
7. Relis chaque fichier annoté comme si tu étais un stagiaire : chaque repère apprend-il quelque chose, ou répète-t-il le code ? Supprime les repères qui répètent le code.

## Livrables

1. Les fichiers annotés, dans le dossier courant.
2. Un fichier `DEBRIEF-JOUR1.md` à la racine, qui sert de plan de passage pour le formateur, avec pour chaque TP : l'ordre des fichiers à ouvrir, les repères `DEBRIEF` à montrer dans l'ordre (nom du fichier et texte court du repère, sans numéro de ligne car ils bougent), les questions à poser aux stagiaires avec leur réponse, et les manipulations à faire dans le navigateur (par exemple : saisir un message vide, changer de salle pendant le décompte, ajouter un événement pour voir le défilement).
3. Un rapport final (dans ta réponse, pas dans un fichier) : nombre de repères par fichier, résultat de chaque vérification ci-dessus avec la commande utilisée, liste des bugs ou incohérences vus dans le code ou entre le code et le cours (sans les corriger), et tout fichier que tu n'as pas pu annoter, avec la raison.
