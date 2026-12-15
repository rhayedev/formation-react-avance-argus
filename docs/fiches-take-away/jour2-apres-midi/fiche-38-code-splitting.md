# Fiche - Le code splitting : pourquoi et où découper

**En une phrase** : le code splitting découpe le JavaScript en plusieurs fichiers chargés à la demande, pour que l'utilisateur ne télécharge pas au départ le code de fonctionnalités qu'il n'ouvrira peut-être jamais.

## Définitions

- **Bundle** : le ou les fichiers JavaScript produits par `npm run build`.
- **Bundle monolithique** : tout le code dans un seul fichier. Plus il est gros, plus le temps avant que la page soit interactive augmente.
- **Chunk** : un fichier produit par le découpage, chargé uniquement quand il est nécessaire.
- **Import dynamique** : `import("./StatsView")`, qui retourne une promesse et déclenche le chargement du fichier.

## Le problème

Sans découpage, l'intégralité du code est envoyée au navigateur, y compris celui de fonctionnalités secondaires. Dans Argus, la vue Statistiques embarque `recharts`, une librairie de graphiques qui pèse plus que le reste de l'application. Un MJ qui n'ouvre jamais l'onglet Statistiques la télécharge quand même.

## Où découper

| Stratégie | Principe | Cas typique |
|---|---|---|
| **Par route** | chaque page principale est un point de découpage | le cas le plus courant, simple avec un routeur |
| **Par fonctionnalité** | une fonctionnalité secondaire et lourde d'une même page devient son propre chunk | un éditeur riche, un graphique complexe, un panneau de debug |

Argus illustre le second cas : les onglets "Supervision", "Statistiques" et "Debug capteurs" vivent sur le même écran, un seul est visible à la fois, et la vue Statistiques est un candidat naturel.

## Vérifier le résultat

1. La sortie de **`npm run build`** liste les fichiers produits : un fichier supplémentaire apparaît pour la vue découpée et le fichier principal **maigrit**.
2. L'onglet **Network** de Chrome DevTools montre que le fichier de la vue n'est demandé qu'au **premier clic** sur l'onglet.

Ordre de grandeur mesuré sur le starter : un bundle principal d'environ 616 kB avant découpage (617 kB avant la mise à jour de Vite du 15 décembre), autour de 202 kB après découpage de la vue Statistiques.

## Le piège classique

**Découper trop fin.** Un chunk de quelques kilooctets coûte une requête réseau pour un gain nul. On découpe ce qui est **lourd** et **pas toujours utilisé**. Autre erreur : importer le module découpé **statiquement** ailleurs (`import { Stats } from ...`) : le bundler le remet alors dans le bundle principal, et le découpage ne sert plus à rien.

## Questions fréquentes

**Le code splitting accélère-t-il le chargement total ?** Il réduit le **chargement initial**. Le code différé arrive plus tard, au premier usage, avec un court délai (d'où le fallback, fiche suivante).

**Est-ce propre à React ?** L'import dynamique est du JavaScript standard ; `React.lazy` en est l'intégration côté composants.

## À retenir

- Découper le bundle réduit le chargement initial
- Par route (cas courant) ou par fonctionnalité (lourde et optionnelle)
- On vérifie dans la sortie du build et dans l'onglet Network
- Un import statique ailleurs annule le découpage
