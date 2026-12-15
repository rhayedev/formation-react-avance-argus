# Fiche - Juger le code produit par une IA

**En une phrase** : le code d'un assistant est plausible par construction ; le juger, ce n'est pas le relire plus longtemps, c'est imposer ce qui n'a pas d'exception, faire relire par un regard neuf, et chercher les scénarios que personne n'a testés.

## Suggéré ou imposé

| Suggéré : l'assistant décide | Imposé : l'outillage décide |
|---|---|
| le prompt, `CLAUDE.md` | un hook, une règle `deny`, la CI |
| suivi presque toujours | appliqué à chaque fois |

```json
{
  "hooks": {
    "Stop": [{ "hooks": [{ "type": "command", "command": "npm run type-check --silent 1>&2 || exit 2" }] }]
  },
  "permissions": { "deny": ["Read(./.env)", "Edit(./server/**)"] }
}
```

Le hook `Stop` lance le type-check quand l'assistant veut s'arrêter ; un code de sortie 2 le renvoie au travail avec les erreurs. Si une ligne de `CLAUDE.md` est encore oubliée malgré l'emphase, elle doit devenir un hook ; à l'inverse, un hook pour une simple préférence est de trop.

## Faire relire, bien

Par une session qui n'a pas écrit le code, avec un cadre :

> « Relis ce diff. Signale uniquement les problèmes de correction, pas de style. Pour chaque problème, donne un scénario concret qui le déclenche. »

Un relecteur à qui l'on demande des problèmes en trouve toujours : sans ce cadre, on corrige des détails et on empile des abstractions. Un problème sans scénario reproductible n'est pas un problème démontré.

## Chercher ce que les tests ne voient pas

- **Les pannes** : bloquer une requête dans l'onglet Network, couper le réseau, mettre `/api/_chaos?rate=1`.
- **Les mutants** : casser volontairement une ligne (supprimer un `clearTimeout`, changer `<=` en `===`) et vérifier qu'un test échoue (fiche du défi D7.1).
- **Les valeurs limites** : 0, négatif, vide, très long, démontage pendant une attente.

## Histoire vraie de cette formation

La solution de référence du jour 3, écrite avec l'aide d'une IA, passait tous ses tests. `RoomDetail` testait `isError` avant la donnée : après une dizaine de secondes de panne réseau, l'écran de la salle était remplacé par une erreur, formulaire compris. Aucun test ne simulait une panne ; c'est en ajoutant ce scénario qu'on l'a trouvé.

## À retenir

- Ce qui n'a pas d'exception : un hook, une règle `deny`, la CI
- Relecture par un regard neuf : pas de style, un scénario par problème
- Juger, c'est tester les pannes, les limites et les mutants
- Celui qui fusionne reste responsable du code
