# Fiche - Le Profiler de React DevTools

**En une phrase** : le Profiler enregistre les rendus pendant un scénario et indique, pour chaque composant, combien de temps il a pris et **pourquoi** il s'est rendu, à condition d'avoir coché l'option qui enregistre les causes.

## Définitions

- **React Developer Tools** : extension de navigateur (Chrome, Firefox, Edge) qui ajoute deux onglets : **Components** (l'arbre de composants) et **Profiler** (l'enregistrement des rendus).
- **Commit** : un cycle où React a appliqué des changements. Chaque pic de la barre du haut du Profiler est un commit.
- **Flamegraph** : vue de l'arbre de composants d'un commit.
- **Ranked** : vue qui classe les composants du commit du plus lent au plus rapide.

## Déroulé d'une session

1. **Réglages (une fois)** : engrenage du Profiler, cocher **"Record why each component rendered while profiling"**. Sans cela, le Profiler dit qu'un composant a rendu, pas pourquoi.
2. Ouvrir l'onglet **Profiler** et cliquer sur le rond bleu d'enregistrement.
3. **Reproduire le scénario** (ici : laisser tourner le simulateur 10 à 15 secondes).
4. Arrêter l'enregistrement. Naviguer entre les commits avec les flèches.
5. Lire le résultat en **Flamegraph** ou en **Ranked**.
6. Cliquer sur un composant : le panneau de droite donne sa durée et **la raison** du rendu.

## Lire un flamegraph

| Ce qu'on voit | Signification |
|---|---|
| Barre **grise** | le composant n'a **pas** rendu pendant ce commit |
| Barre colorée | le composant a rendu, du bleu (rapide) au jaune (le plus lent du commit) |
| Largeur de la barre | temps de rendu |

## Les raisons de rendu à reconnaître

| Raison affichée | Ce que ça signifie | Remède |
|---|---|---|
| *The parent component rendered* | le parent s'est rendu, les props de ce composant n'ont **pas** changé | `React.memo` (fiche 32) |
| *Props changed: room* | une prop a changé de **référence** | stabiliser la prop, ou le rendu est légitime |
| *Hooks changed* | un state ou un reducer interne a changé | légitime, ou state mal placé |
| *Context changed* | la valeur d'un contexte lu a changé | `value` recréée à chaque rendu ? (fiche 36) |

Ces raisons sont le **cœur du diagnostic** : elles disent quel remède appliquer, au lieu de mémoïser au hasard.

## Un outil de démonstration : le surlignage

Dans l'onglet **Components**, l'option **"Highlight updates when components render"** (réglages généraux) dessine un cadre coloré autour de chaque composant qui se re-rend à l'écran. On voit visuellement une colonne entière de cartes clignoter alors qu'une seule a reçu un événement.

## Le piège classique

**Oublier de cocher "Record why each component rendered".** On obtient des durées mais aucune explication, et on est tenté de deviner. Autre piège : analyser des **durées absolues** en développement, gonflées par `StrictMode` (fiche 28) : on compare des avant/après.

## Questions fréquentes

**Faut-il le build de production ?** Non pour comprendre les raisons de rendu. Pour des durées réalistes, oui (avec un profilage de production).

**Le Profiler remplace-t-il `console.count` ?** Il l'enrichit : durée et cause en plus du nombre.

## À retenir

- Cocher "Record why each component rendered" avant d'enregistrer
- Barre grise : n'a pas rendu. Couleur : a rendu (bleu rapide, jaune lent)
- Les raisons de rendu indiquent le bon remède
- On compare des avant/après dans les mêmes conditions
