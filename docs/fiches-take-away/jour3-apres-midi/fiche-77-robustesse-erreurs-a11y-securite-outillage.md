# Fiche - Robustesse : erreurs, accessibilité, sécurité, outillage

**En une phrase** : une application React professionnelle se dégrade proprement quand quelque chose échoue, s'utilise au clavier et au lecteur d'écran, ne fait jamais confiance au HTML qu'elle reçoit, et confie ses règles à l'outillage plutôt qu'à la mémoire de l'équipe.

## Erreurs : échouer petit

- Une **Error Boundary par zone fonctionnelle** (une vue, un panneau), pas une seule à la racine : une vue qui plante ne doit pas emporter la console entière (fiche 40).
- Chaque requête a un **état d'erreur visible**, et une erreur de rafraîchissement n'efface pas des données déjà affichées (fiche 60).
- Une action qui échoue garde la saisie de l'utilisateur et propose de réessayer (fiche 65).
- On ne « avale » jamais une erreur : un `catch` vide cache le problème au lieu de le traiter.

## Accessibilité : le HTML d'abord

- Un élément cliquable est un `<button>`, un lien qui change de page est un `<a href>`.
- Chaque champ a un `<label>` ; une erreur porte `aria-invalid` et un message annoncé (`role="alert"`).
- Les changements asynchrones importants sont annoncés (`role="status"` pour un chargement).
- Le focus est géré après une action : retour dans le champ après un envoi, focus sur une fenêtre modale à l'ouverture.
- Bonus : ce sont exactement les éléments que `getByRole` sait trouver. Un composant accessible est un composant testable.

## Sécurité côté client

- React échappe le texte : `{message}` est sûr, même si le message contient du HTML.
- `dangerouslySetInnerHTML` désactive cette protection : seulement avec un HTML **assaini** (une bibliothèque comme DOMPurify), jamais avec une donnée brute.
- **Tout ce qui est dans le bundle est public.** Avec Vite, une variable d'environnement préfixée `VITE_` est intégrée au code envoyé au navigateur : jamais de clé secrète dedans. Un secret reste côté serveur.
- Une donnée externe (API, `localStorage`, URL) est validée avant usage, pas castée (fiche 76).

## Outillage : ce que l'équipe n'a pas à retenir

| Quoi | Avec quoi |
|---|---|
| Types | TypeScript strict, `npm run type-check` en CI |
| Règles React, accessibilité, `any` | oxlint ou ESLint, règles de la fiche 72 |
| Format | un formateur automatique |
| Comportement | Vitest et Testing Library, Playwright pour les parcours critiques |
| Tout ce qui précède | la CI, qui bloque la fusion si une étape échoue |

Une règle qui revient trois fois en code review devient une règle d'outil.

## À retenir

- Error Boundaries par zone, erreurs visibles, saisie jamais perdue
- HTML sémantique : accessible et testable
- Pas de HTML brut, pas de secret dans le bundle (`VITE_` est public)
- Ce qui se vérifie automatiquement passe par l'outillage et la CI
