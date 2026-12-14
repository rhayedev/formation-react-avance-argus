# Formation React Avancé : Jour 3
## Fiches TP

Document remis aux stagiaires. Le TP indique un point de départ, une consigne, un résultat attendu, et des indices sous forme de renvoi vers la fiche de cours complet du jour 3 en cas de blocage.

**Point de départ.** Le TP8 s'appuie sur le starter `argus-starter-jour3-tp8` : c'est le projet Argus après les corrections du jour 2 (mémoization, code splitting, tests), accompagné d'une **API mock**. Il est fourni pour que tout le groupe reparte de la même base.

```bash
unzip argus-starter-jour3-tp8.zip && cd argus-starter-jour3-tp8
npm install
npx playwright install chromium    # une seule fois
npm run dev
```

Le README du starter décrit les routes de l'API mock. Elle est branchée sur le serveur de développement : `npm run dev` suffit, il n'y a pas de second processus à lancer.

---

## TP8 : Récupérer et modifier des données API avec TanStack Query

**Durée indicative** : 2h

### Point de départ

Aujourd'hui, les données d'Argus sont **locales** : les salles sont générées dans `App.tsx`, un simulateur de capteurs ajoute des événements, l'envoi d'un indice se contente d'un `console.log` et la résolution d'une énigme est stockée dans un `useState`. Rien n'est partagé avec un serveur.

Le starter embarque une API mock (`/api/rooms`, `/api/rooms/:id`, `/api/rooms/:id/hints`, `/api/rooms/:id/puzzles/:puzzleId`). Chaque appel met 300 à 700 ms à répondre, ce qui rend les états de chargement visibles. Un faux capteur ajoute côté serveur un événement à une salle toutes les 1,5 s.

`@tanstack/react-query` est déjà installé mais rien n'est encore branché. L'objectif est de remplacer l'état local par l'état serveur.

### Consigne

**Étape 0 : brancher TanStack Query (10 min)**

1. Créer un `QueryClient` et envelopper l'application dans un `QueryClientProvider` (dans `main.tsx`). Se demander **où** le client doit être créé et pourquoi.

**Étape 1 : afficher la liste des salles depuis l'API (25 min)**

2. Créer un fichier `src/api/rooms.ts`. Y écrire une fonction qui récupère `/api/rooms`. Elle doit **lever une erreur** quand la réponse n'est pas un succès (le comportement par défaut de `fetch` ne suffit pas).
3. Dans `App.tsx`, remplacer le `useState(generateRooms(...))` et le simulateur de capteurs par un `useQuery`. Supprimer le simulateur, devenu inutile.
4. Afficher trois états distincts :
   - pendant le chargement : un message `role="status"` contenant "Chargement des salles…" ;
   - en cas d'erreur : un message `role="alert"` et un bouton "Réessayer" ;
   - en cas de succès : la console, comme avant.
5. Vérifier l'état d'erreur : arrêter l'API en renommant temporairement l'URL dans votre fonction, constater le message et le bouton, puis corriger.

**Étape 2 : garder la liste à jour (10 min)**

6. Le serveur ajoute des événements en continu. Faire en sorte que la liste se rafraîchisse toute seule toutes les 3 secondes, **sans** `setInterval` écrit à la main.
7. Isoler la définition de la requête (clé et fonction) pour qu'elle puisse être réutilisée par plusieurs composants sans dupliquer la clé.
8. Observer les compteurs `Render RoomCard` à chaque rafraîchissement. Que constatez-vous pour les salles dont les données n'ont pas changé ? Pourquoi ?

**Étape 3 : le détail d'une salle (25 min)**

9. `RoomDetail` reçoit aujourd'hui un objet `room` en props. Le transformer pour qu'il reçoive un `roomId` et charge lui-même la salle avec une requête dédiée (clé `["rooms", roomId]`).
10. Gérer les états chargement et erreur du détail. Attention : le hook `useCountdown` ne doit pas démarrer avec une salle inexistante. Trouver une structure de composants qui respecte les règles des hooks.
11. La résolution des énigmes ne passe plus par `usePuzzles` : supprimer ce hook et son test, et calculer la progression directement à partir des énigmes de la salle.

**Étape 4 : envoyer un indice (20 min)**

12. Écrire une mutation qui envoie un `POST` à `/api/rooms/:id/hints` avec le message saisi.
13. Après un envoi réussi, l'indice doit apparaître dans le fil d'événements **et** le compteur d'événements de la carte dans la liste doit se mettre à jour. Choisir la clé à invalider en conséquence.
14. Afficher un message d'erreur "L'indice n'a pas pu être envoyé." si la mutation échoue.

**Étape 5 : résoudre une énigme avec mise à jour optimiste (25 min)**

15. Écrire une mutation `PATCH /api/rooms/:id/puzzles/:puzzleId` avec `{ "status": "solved" }`.
16. La barre de progression doit changer **immédiatement** au clic, sans attendre les 300 à 700 ms de la réponse. Implémenter une mise à jour optimiste.
17. Provoquer un échec : ouvrir `http://localhost:5173/api/_chaos?rate=1` (toutes les écritures échouent), puis résoudre une énigme. L'énigme doit revenir à son état précédent et un message "la modification a été annulée" doit s'afficher. Ouvrir `/api/_reset` pour remettre l'API en état normal.

**Bonus (si le temps le permet)**

18. Régler `staleTime` pour que le passage d'une salle à l'autre n'entraîne pas de rechargement inutile, et comparer le comportement avec la valeur par défaut.
19. Précharger le détail d'une salle au survol de sa carte dans la liste (`prefetchQuery`).

### Résultat attendu

- La liste des salles vient de l'API, avec des états de chargement et d'erreur distincts, et se rafraîchit toute seule.
- Le détail d'une salle charge ses propres données ; le minuteur démarre à la bonne valeur.
- Un indice envoyé apparaît dans le fil d'événements, et le compteur de la carte est à jour.
- La résolution d'une énigme est visible immédiatement, et revient en arrière avec un message en cas d'échec serveur.
- Il n'y a plus de `useState` contenant des données serveur, ni de `setInterval` de rafraîchissement.

### Critère d'acceptation automatique

Le starter contient `e2e/tp8.spec.ts` (4 tests). Au départ, **3 tests échouent**, c'est normal : chargement, envoi d'indice, échec serveur. Le test de mise à jour optimiste passe déjà, parce que l'état local est instantané ; il doit **continuer** à passer une fois l'état local remplacé par l'API, ce qui est précisément le piège de l'étape 5. À la fin du TP, les 4 tests passent.

```bash
npm run e2e -- e2e/tp8.spec.ts
```

Les autres vérifications restent à passer : `npm run type-check`, `npm run lint`, `npm run test:run`.

### En cas de blocage

- Distinguer state client et state serveur → fiche de cours, §1.2 et §1.3
- Installer TanStack Query, créer le `QueryClient` et le `QueryClientProvider` → fiche de cours, §2.1
- Écrire un `useQuery`, gérer `isPending` et `isError` → fiche de cours, §2.2 et §2.3
- `fetch` ne produit pas d'erreur sur une réponse 4xx ou 5xx → fiche de cours, §2.2 et §2.7
- Comprendre la `queryKey`, `staleTime` et `gcTime` → fiche de cours, §2.4
- Rafraîchir automatiquement, partage structurel → fiche de cours, §2.8
- Définir clé et fonction une seule fois → fiche de cours, §2.9
- Appeler un hook alors que la donnée n'est pas encore là → fiche de cours, §2.10
- Invalider le cache après une mutation, invalidation par préfixe → fiche de cours, §2.5 et §2.6
- Mise à jour optimiste et retour arrière → fiche de cours, §2.7
