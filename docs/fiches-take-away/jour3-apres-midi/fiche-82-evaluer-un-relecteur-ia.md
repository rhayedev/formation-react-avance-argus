# Fiche - Évaluer un relecteur IA

**En une phrase** : pour juger un relecteur, il faut connaître la réponse ; avec une vérité terrain, on mesure ce qu'il trouve, ce qu'il invente, et l'effet de la consigne et de l'outillage.

## La vérité terrain

Un fichier dont on connaît tous les problèmes. Dans Argus : `RoomInsights.a-relire.tsx`, cinq hooks mal choisis, chacun prouvé par un test (fiche 81).

## Les mesures

| Mesure | Ce qu'elle dit |
|---|---|
| Vrais problèmes trouvés (sur 5) | le **rappel** : trouve-t-il tout ? |
| Fausses alertes | la **précision** : ce qu'il signale est-il vrai ? |
| Remarques de style | le bruit |
| Scénario concret fourni | sait-il prouver ce qu'il avance ? |

Une fausse alerte : un problème signalé qui n'en est pas un, ou qu'on ne peut pas reproduire. Point de comparaison sûr : oxlint trouve 1 problème sur 5.

## Trois versions à comparer

1. **Consigne naïve** : « Relis ce composant et liste ses problèmes. »
2. **Consigne cadrée** : une grille, « pas de style », « un scénario concret et reproductible par problème, sinon ne le signale pas », « si tu ne trouves rien, dis-le ».
3. **Outillage** : la vérification n'est plus demandée, elle est imposée.

## L'outillage avec Claude Code

Un sous-agent, fichier Markdown dans `.claude/agents/` :

```markdown
---
name: relecteur-hooks
description: Relit un composant React et signale uniquement les hooks mal choisis, avec un scénario qui le prouve.
tools: Read, Grep, Glob
---

Pour chaque problème : la ligne, un scénario concret et reproductible, la correction en une phrase.
Si tu n'as pas de scénario concret, tu ne signales pas le problème.
```

Un hook et une règle dans `.claude/settings.json` :

```json
{
  "hooks": {
    "Stop": [
      { "hooks": [{ "type": "command", "command": "npm run test:defis --silent -- --run hooks 1>&2 || exit 2" }] }
    ]
  },
  "permissions": { "deny": ["Edit(./src/expert/**/*.test.tsx)"] }
}
```

Le hook `Stop` lance les tests quand l'assistant veut s'arrêter ; le code de sortie 2 le renvoie au travail. La règle `deny` l'empêche de « réussir » en modifiant les tests.

Sans Claude Code : donner le composant **et** les tests à l'assistant, lancer les tests soi-même, lui renvoyer les échecs, compter les allers-retours.

## Ce qu'on en tire

- Le score dépend de l'assistant et de la consigne : n'annoncez pas de chiffre à l'avance, comparez les versions
- Le rappel et la précision ne vont pas forcément ensemble : une consigne qui exige un scénario réduit les fausses alertes
- La vérification automatique change souvent davantage le résultat qu'une consigne mieux écrite
- Celui qui fusionne reste responsable du code

## À retenir

- Une vérité terrain avant toute évaluation
- Rappel (trouver tout) et précision (ne signaler que du vrai), mesurés séparément
- Suggéré (consigne, sous-agent) puis imposé (hook, `deny`) : comparez les deux
