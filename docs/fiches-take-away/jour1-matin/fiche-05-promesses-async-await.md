# Fiche - Promesses, async/await et fetch

**En une phrase** : une promesse représente le résultat futur d'une opération asynchrone, `async/await` permet de l'écrire comme du code séquentiel, et `fetch` ne rejette sur une erreur HTTP que si on le fait soi-même.

## Définitions

- **Promesse (`Promise`)** : objet qui représente une valeur qui n'est pas encore là. Trois états : *pending* (en attente), *fulfilled* (résolue avec une valeur), *rejected* (rejetée avec une erreur). Une fois réglée, elle ne change plus.
- **`.then / .catch / .finally`** : enchaînent des traitements. Chaque `.then` retourne une **nouvelle** promesse.
- **`async` / `await`** : une fonction `async` retourne toujours une promesse. `await` met la fonction en pause jusqu'à ce que la promesse soit réglée.
- **`Promise.all`** : lance plusieurs promesses en parallèle et attend qu'elles soient toutes réglées.

## Exemples

```ts
fetch("/api/rooms")
  .then((res) => res.json())
  .then((rooms) => console.log(rooms))
  .catch((err) => console.error(err))
  .finally(() => console.log("terminé"));
```

Le même code avec `async/await` :

```ts
async function fetchRoom(id: string): Promise<Room> {
  const res = await fetch(`/api/rooms/${id}`);
  if (!res.ok) throw new Error(`Requête échouée (${res.status})`);
  return res.json();
}

const [rooms, stats] = await Promise.all([fetchRooms(), fetchStats()]); // en parallèle
```

## Le piège classique : `fetch` ne rejette pas sur un 404 ou un 500

`fetch` ne rejette que sur une **panne réseau**. Une réponse 404 ou 500 est une réponse valide pour lui. Si vous ne testez pas `res.ok` et ne levez pas d'erreur vous-même, le code croit que tout s'est bien passé et traite le corps de l'erreur comme des données. C'est l'erreur la plus fréquente du TP8.

## Les trois points qui reviennent dans React

1. **Le callback d'un `useEffect` ne peut pas être `async`** : il retournerait une promesse, alors que React attend rien ou une fonction de nettoyage. On appelle une fonction asynchrone à l'intérieur :
   ```tsx
   useEffect(() => {
     async function load() { /* await ... */ }
     load();
   }, []);
   ```
2. **Les réponses obsolètes (race condition)** : si l'identifiant change pendant qu'une requête est en vol, la réponse tardive de l'ancienne peut écraser la bonne. On l'ignore dans le cleanup :
   ```tsx
   useEffect(() => {
     let ignore = false;
     fetchRoom(roomId).then((room) => {
       if (!ignore) setRoom(room);
     });
     return () => { ignore = true; };
   }, [roomId]);
   ```
3. **Gérer chargement, erreur et annulation à la main est répétitif.** C'est ce que TanStack Query prend en charge (jour 3).

## Questions fréquentes

**`await` bloque-t-il le navigateur ?** Non : il suspend seulement la fonction `async`, le reste du programme continue.

**`try/catch` ou `.catch` ?** Équivalents. Avec `async/await`, on utilise `try/catch`.

**Pourquoi `Promise.all` plutôt que deux `await` de suite ?** Deux `await` successifs s'exécutent l'un après l'autre. `Promise.all` lance les deux en même temps.

## À retenir

- Une promesse est *pending*, *fulfilled* ou *rejected*, puis elle ne bouge plus
- `fetch` ne rejette pas sur un statut HTTP d'erreur : tester `res.ok` et lever l'erreur
- Le callback d'un `useEffect` n'est pas `async`
- Une réponse tardive peut écraser la bonne : drapeau `ignore` dans le cleanup, ou TanStack Query
