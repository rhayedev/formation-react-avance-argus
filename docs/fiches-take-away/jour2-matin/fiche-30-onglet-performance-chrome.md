# Fiche - L'onglet Performance de Chrome : est-ce que l'utilisateur le ressent ?

**En une phrase** : le Profiler de React répond à "qui s'est rendu et pourquoi", l'onglet Performance de Chrome répond à "est-ce que l'utilisateur le ressent", en montrant ce que fait tout le navigateur (JavaScript, styles, mise en page, peinture).

## Définitions

- **Thread principal (Main)** : le fil d'exécution qui fait tourner JavaScript et dessine la page. S'il est occupé, la page ne répond plus.
- **Long task** : tâche du thread principal de plus de **50 ms**, signalée par un coin rouge. Pendant ce temps, aucun clic n'est pris en compte.
- **Bottom-Up** : vue qui classe les fonctions par temps passé.

## Déroulé

1. Ouvrir Chrome DevTools, onglet **Performance**.
2. Dans les réglages de capture (engrenage), choisir **CPU : 4x slowdown**. Un ordinateur de développement est bien plus rapide que le téléphone d'un utilisateur : ralentir le processeur rend visibles des problèmes qui passent inaperçus sur une machine puissante.
3. Lancer l'enregistrement, **reproduire le scénario** quelques secondes (ici : 8 à 10 s sans toucher à la page, avec `?rooms=20`), arrêter. Cliquer dans le vide de la chronologie pour que **toute la plage** soit sélectionnée : sinon Bottom-Up n'analyse qu'un morceau.
4. Sur la ligne **Main**, repérer les **Long tasks**.
5. Sélectionner une tâche longue et ouvrir l'onglet **Bottom-Up** : une fonction applicative qui domine la liste (ici, un calcul appelé depuis le corps d'un composant) désigne ce qu'il faut optimiser.

## Ce que React 19.2 ajoute

En mode développement, React 19.2 insère dans l'onglet Performance des pistes dédiées (**Scheduler** et **Components**) qui affichent directement les rendus de composants sur la chronologie, sans quitter Chrome DevTools.

## Quand l'utiliser plutôt que le Profiler React

| Question | Outil |
|---|---|
| Quel composant se rend, et pourquoi ? | Profiler React |
| La page se fige-t-elle ? Pendant combien de temps ? | Performance de Chrome |
| Quelle fonction coûte le plus ? | Performance de Chrome, onglet Bottom-Up |
| Le bundle est-il trop gros ? | Network, et la sortie de `npm run build` (jour 2 après-midi) |

## Le piège classique

**Mesurer sans ralentir le processeur** : sur une machine de développement rapide, une tâche de 30 ms semble anodine, alors qu'elle dure 120 ms sur un mobile. À l'inverse, ne tirez pas de conclusion d'une mesure unique : refaites le même scénario plusieurs fois.

**Chercher un nom de fonction dans un build de production** : `npm run preview` sert du code minifié, Bottom-Up affiche alors des noms comme `qB` au lieu de `estimateCompletion`. Pour **identifier** la fonction coupable, enregistrez sur le serveur de développement ; pour **chiffrer** un avant/après, comparez deux builds de production entre eux.

## Questions fréquentes

**Que faire d'une long task ?** La localiser dans Bottom-Up. Si elle vient d'un calcul dans le corps d'un composant : `useMemo` (fiche 33) ou le déplacer hors du rendu. Si elle vient d'un trop grand nombre de rendus : `memo`, ou déplacer le state.

**Un seuil de 50 ms, d'où vient-il ?** C'est la limite au-delà de laquelle une interaction n'est plus perçue comme instantanée.

## À retenir

- Performance de Chrome : ce que ressent l'utilisateur. Profiler React : qui se rend et pourquoi
- Toujours ralentir le CPU (4x) pour simuler un appareil modeste
- Chercher les Long tasks sur Main, puis Bottom-Up pour trouver la fonction coupable
- Même scénario avant et après
