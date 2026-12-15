# Fiche - Travailler avec un assistant de code

**En une phrase** : un assistant comme Claude Code lit votre code mieux qu'on ne le croit, mais il ne voit ni vos décisions, ni ce que « fini » veut dire, ni s'il s'est trompé : c'est à vous de lui donner ces trois choses.

## Les trois réflexes

Ils reprennent la page « Best practices » de la documentation officielle de Claude Code.

**1. Lui dire ce qu'il ne peut pas voir.** Le symptôme, les fichiers, ce que « corrigé » veut dire, une préférence entre deux approches. Pas la structure du projet : il la trouve en lisant.

| Plutôt que | Essayez |
|---|---|
| « corrige le formulaire d'indice » | « quand l'envoi échoue, le texte saisi est perdu. Regarde `HintForm` et `RoomDetail`, écris d'abord un test qui reproduit, puis corrige » |

**2. Lui donner une vérification qui répond oui ou non.** Un test, un type-check, un build. Sans elle, il s'arrête quand le travail **a l'air** fini, et c'est vous qui servez de suite de tests.

**3. Lui demander des preuves.** La commande lancée et sa sortie, pas « tous les tests passent ».

## CLAUDE.md : court, et seulement l'invisible

Ce fichier est relu à chaque session. Il ne contient que ce que l'outil ne trouverait pas seul : les commandes de vérification, les décisions d'équipe, les pièges du dépôt.

```markdown
# Commandes
- Tests unitaires : `npm run test:run`
- E2E : `npm run e2e -- --workers=1` (les tests du TP8 échouent en parallèle)

# Pièges
- Après un rafraîchissement raté, `isError` est vrai mais `data` reste disponible : tester `!room`
```

Test pour chaque ligne : pourrait-il le trouver en lisant le code, et irait-il le chercher ? Si oui aux deux, la ligne est inutile. `/init` propose une première version ; le travail consiste surtout à retirer des lignes.

## Le piège classique

**La demande vague sans vérification** : l'assistant livre une solution plausible, vous la fusionnez, et le problème réapparaît en production. Ce n'est pas l'outil qui a échoué, c'est la boucle qui n'était pas fermée.

## Questions fréquentes

**Et si je n'ai pas Claude Code ?** Les trois réflexes valent pour n'importe quel assistant, y compris dans le navigateur : donnez les fichiers, dites ce que « fini » veut dire, lancez vous-même la vérification.

## À retenir

- Dire ce qu'il ne voit pas, pas ce qu'il lit
- Une vérification qui répond oui ou non, sinon c'est vous le test
- Des preuves : la commande et sa sortie
- Un CLAUDE.md court, fait de commandes, de décisions et de pièges
