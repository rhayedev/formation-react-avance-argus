# Fiche - Pourquoi le state serveur n'est pas "juste un state de plus"

**En une phrase** : récupérer des données avec `useState` et `useEffect` fonctionne pour un cas isolé, mais ne résout aucun des problèmes propres au state serveur : doublons, données périmées, chargement et erreurs répétés, absence de nouvelle tentative.

## L'approche naïve

```tsx
function RoomList() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/rooms")
      .then((res) => res.json())
      .then((data) => {
        setRooms(data);
        setIsLoading(false);
      });
  }, []);

  // ...
}
```

Cela marche. Mais regardez ce que ce code **ne fait pas** :

## Ce que l'approche naïve ne gère pas

| Problème | Conséquence |
|---|---|
| **Pas de partage ni de déduplication** | deux composants qui montent la même requête la déclenchent chacun séparément |
| **Aucune revalidation** | la donnée devient obsolète (retour sur l'onglet après un moment, reconnexion réseau) sans que rien ne la rafraîchisse |
| **Chargement et erreur à réécrire** | chaque nouvel appel répète `isLoading`, `error`, et leurs transitions |
| **Pas de nouvelle tentative** | un échec réseau temporaire reste un échec |
| **Pas d'annulation** | une réponse tardive d'une ancienne requête peut écraser la bonne (fiche 05) |
| **`res.ok` oublié** | une réponse 404 ou 500 est traitée comme une donnée valide (fiche 05) |
| **Pas de cache** | revenir sur un écran refait toute la requête et réaffiche un spinner |

Chacun de ces points est un petit bug ou une petite dette. Ensemble, ils reconstituent un cache et un moteur de synchronisation écrits à la main.

## Le raisonnement

> Ce n'est pas un état de plus, c'est un **problème de synchronisation** entre deux systèmes.

Une librairie spécialisée apporte le cache, la synchronisation, la revalidation, les nouvelles tentatives et l'annulation, **déjà testés**. C'est précisément ce que fait TanStack Query (fiche suivante).

## Le piège classique

Répondre "je mets les données de l'API dans Zustand" : on déplace le même problème dans un store. Le store ne fournit ni déduplication, ni revalidation, ni nouvelles tentatives, ni cache par clé. Il faut tout réécrire, et on reconstruit TanStack Query en moins bien.

## Questions fréquentes

**Faut-il TanStack Query pour une seule requête dans une petite application ?** Pas forcément : un `fetch` dans un effet, avec `res.ok` et une annulation, peut suffire. Le seuil est franchi quand plusieurs composants partagent des données, qu'on modifie ces données, ou qu'on doit les garder à jour.

**D'autres solutions ?** SWR est proche de TanStack Query. Les frameworks (Next.js, React Router) offrent leurs propres mécanismes de chargement de données côté serveur.

## À retenir

- `useState` + `useEffect` ne gèrent ni doublons, ni revalidation, ni erreurs, ni cache
- Le state serveur est un problème de synchronisation, pas un state de plus
- Le mettre dans un store global déplace le problème sans le résoudre
- Une librairie dédiée apporte ces mécanismes déjà éprouvés
