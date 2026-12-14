# Fiche - State client et state serveur

**En une phrase** : le state client est une donnée dont l'interface est la source de vérité ; le state serveur est une donnée qui vit ailleurs (base de données, API) et dont le frontend ne détient qu'une copie temporaire, potentiellement périmée dès sa réception.

## Définitions

- **State client** : n'existe nulle part ailleurs que dans l'UI. Valeur d'un champ de formulaire en cours de saisie, modale ouverte ou fermée, onglet actif.
- **State serveur** : vit côté serveur. Le frontend en garde un **cliché** qui peut être obsolète à tout moment.
- **Source de vérité** : l'endroit qui fait foi. Pour le state serveur, c'est le serveur.

## Dans Argus

| Donnée | Nature | Où la ranger |
|---|---|---|
| Salle sélectionnée dans l'interface | **client** | `useState` ou Context |
| Onglet actif (Supervision, Statistiques) | **client** | `useState` |
| Texte d'un indice en cours de saisie | **client** | `useState` |
| Liste des salles | **serveur** | TanStack Query |
| Énigmes et statuts d'une salle | **serveur** | TanStack Query |
| Indices déjà envoyés | **serveur** | TanStack Query |

## Pourquoi la distinction compte

Les deux natures n'ont **pas les mêmes problèmes** :

| | State client | State serveur |
|---|---|---|
| Peut devenir obsolète sans qu'on le sache | non | **oui** |
| Plusieurs composants le demandent | on le partage | doublons de requêtes à éviter |
| Chargement et erreur | sans objet | à gérer à chaque fois |
| Rafraîchissement | sans objet | à planifier (focus, reconnexion, intervalle) |
| Modification | immédiate | passe par le réseau, peut échouer |

Les traiter de la même façon revient à réimplémenter, à la main et mal, un cache.

## Le piège classique

**Copier une donnée serveur dans un state local** : `const [room, setRoom] = useState(data)`. On obtient deux sources de vérité : la copie ne suit plus les rafraîchissements du cache. Une donnée serveur se **lit** depuis la requête (fiche 52), elle ne se recopie pas.

## Questions fréquentes

**Une donnée peut-elle être des deux natures ?** Oui, à des moments différents : le brouillon d'un indice (client) devient un indice enregistré (serveur) quand il est envoyé. On ne les stocke pas au même endroit.

**Où va la salle "sélectionnée" ?** Son **identifiant** est du state client. La **salle** correspondante est du state serveur, obtenue en passant cet identifiant à la requête.

## À retenir

- Client : l'UI est la vérité. Serveur : le serveur est la vérité, l'UI a une copie
- Chaque nature a ses outils (state local ou Context, TanStack Query)
- On ne recopie pas une donnée serveur dans un `useState`
- L'identifiant sélectionné est client, l'entité est serveur
