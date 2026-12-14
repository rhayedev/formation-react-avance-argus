# Fiche - Tests : état de l'art et pyramide

**En une phrase** : pour une application React en 2026, on teste les composants avec Vitest et React Testing Library, les parcours critiques avec Playwright, et on garde la forme classique de la pyramide : beaucoup de tests rapides en bas, peu de tests lents en haut.

## Définitions

- **Vitest** : lanceur de tests aligné sur Vite. Sert à écrire et exécuter les tests.
- **React Testing Library (RTL)** : bibliothèque qui rend un composant et permet de l'interroger **comme le ferait un utilisateur** (texte, rôle, label).
- **Playwright** : outil de tests **end-to-end** qui pilote un vrai navigateur.
- **jsdom** : simulation de navigateur dans Node, utilisée par Vitest pour rendre des composants.

## La pyramide

| Niveau | Outil | Quantité | Vitesse |
|---|---|---|---|
| Unitaire et composant | Vitest + RTL | **beaucoup** | très rapide |
| Intégration | Vitest + RTL | moyen | rapide |
| End-to-end | Playwright | **peu**, parcours critiques | lent |

Plus on monte, plus les tests sont lents et coûteux à maintenir : on réserve les E2E à ce que les niveaux inférieurs ne peuvent pas couvrir seuls.

## La philosophie de RTL

On teste **ce que voit et fait l'utilisateur**, pas les détails d'implémentation. Un test qui interroge le state interne ou le nom d'un composant casse à chaque refactor ; un test qui clique sur un bouton et lit le résultat à l'écran survit aux refactors qui ne changent rien d'observable.

## Repères historiques

- **enzyme** a longtemps été la référence, mais sa dernière publication date de 2019 et il n'a pas d'adaptateur officiel pour React 19 (npm refuse son installation). Un projet qui l'utilise encore est **à migrer**, pas un modèle.
- **Jest** reste très présent sur l'existant et en React Native. Son API est quasiment identique à celle de Vitest : ce qu'on apprend ici est transférable.
- **Cypress** reste rencontré, avec des concepts communs à Playwright (piloter un vrai navigateur, cibler par rôle accessible, attendre les états asynchrones).

## Le piège classique

**Inverser la pyramide** : n'écrire que des tests E2E, lents et fragiles, parce qu'ils "testent vraiment tout". Ou à l'inverse, ne tester que des fonctions isolées et manquer les bugs d'assemblage. On vise l'équilibre : l'essentiel en bas, l'assemblage au milieu, les parcours vitaux en haut.

## Questions fréquentes

**Quel taux de couverture viser ?** Un nombre n'est pas un objectif. Mieux vaut couvrir les comportements importants (formulaire d'indice, minuteur) que viser un pourcentage.

**Tester un composant ou un hook ?** Un hook avec de la logique non triviale se teste isolément (`renderHook`, fiche 45) ; un composant se teste par son rendu et ses interactions.

## À retenir

- Vitest + RTL pour les composants, Playwright pour les parcours critiques
- Pyramide : beaucoup en bas, peu en haut
- RTL : tester comme l'utilisateur
- enzyme est à migrer ; Jest et Cypress se rencontrent encore
