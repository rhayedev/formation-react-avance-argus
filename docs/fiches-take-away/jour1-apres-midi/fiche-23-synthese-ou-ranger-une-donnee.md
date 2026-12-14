# Fiche de synthèse - Où ranger une donnée ? (state, dérivé, ref, contexte)

**En une phrase** : devant une donnée, on se pose toujours les mêmes questions dans le même ordre, et la réponse dit si c'est une prop, un state, une valeur dérivée, une ref ou un contexte.

## L'arbre de décision

1. **Peut-on la calculer à partir de props ou de state existants ?**
   Oui : c'est une **valeur dérivée**. On la calcule pendant le rendu, on ne la stocke pas (fiche 16).
2. **Vient-elle du parent ?**
   Oui : c'est une **prop**. On la lit, on ne la modifie jamais (fiche 08).
3. **L'utilisateur doit-il la voir changer à l'écran ?**
   - Oui : c'est un **state** (`useState`, ou `useReducer` si les transitions sont nombreuses : fiches 09 et 13).
   - Non (id de timer, nœud DOM, valeur précédente, drapeau) : c'est une **ref** (fiche 20).
4. **Est-elle lue à de nombreux endroits, à des profondeurs variables ?**
   Oui : on la publie dans un **contexte** (fiche 18) en veillant à la découper et à la stabiliser (fiche 19). Sinon, on remonte le state au parent commun et on passe des props (fiche 17).

## Tableau récapitulatif

| Outil | Persiste entre rendus | Déclenche un rendu | Cas typique dans Argus |
|---|---|---|---|
| Variable locale | non (recréée) | non | calcul intermédiaire dans le rendu |
| Valeur dérivée | non (recalculée) | non | `progress` d'une salle |
| `useState` | oui | oui | salle sélectionnée, texte d'un indice |
| `useReducer` | oui | oui | statuts des énigmes |
| `useRef` | oui | non | id de timer, champ à focaliser |
| Contexte | oui (dans le provider) | oui, chez tous les consommateurs | session de jeu partagée |

## Les erreurs de rangement les plus fréquentes

| Erreur | Correction |
|---|---|
| Un `useState` pour une valeur calculable | la calculer dans le rendu |
| Un `useEffect` qui recopie un state dans un autre | supprimer le second state |
| Un `useState` pour un id de timer | `useRef` |
| Une `useRef` pour un texte affiché | `useState` |
| Un contexte pour passer une donnée sur un niveau | des props |
| Un contexte unique pour tout | un contexte par fréquence de changement |

## À retenir

- Calculer plutôt que stocker
- Vu à l'écran : state. Pas vu : ref
- Partagé largement : contexte (découpé, valeur stable). Sinon : props
