# Fiche - Node, npm, npx et le lockfile

**En une phrase** : Node exécute le JavaScript hors du navigateur, npm installe les paquets dont le projet dépend, et le fichier `package-lock.json` garantit que tout le monde installe exactement les mêmes versions.

## Définitions

- **Node.js** : environnement d'exécution JavaScript hors navigateur, construit sur **V8** (le moteur de Chrome). V8 compile et exécute le JS. Node ajoute les API qu'un navigateur n'expose pas : fichiers, réseau, processus.
- **npm** : registre public de paquets et outil en ligne de commande, installé avec Node, qui installe et publie ces paquets.
- **yarn / pnpm** : alternatives à npm. Elles apportent surtout de la vitesse et une gestion différente du dossier `node_modules`. Le choix est un choix d'équipe, pas une vérité technique.
- **npx** : exécute un outil fourni par un paquet sans l'installer globalement (`npx playwright install chromium`).
- **`package.json`** : décrit le projet : dépendances, versions autorisées, scripts (`npm run dev`).
- **`package-lock.json`** : le "lockfile". Il fige la version exacte de **chaque** paquet installé, y compris les dépendances indirectes.

## Les versions : ce que veut dire `^`

```json
"react": "^19.2.8"
```

`^19.2.8` signifie "19.2.8 ou toute version plus récente en 19.x". Sans lockfile, deux installations à une semaine d'écart peuvent donner deux versions différentes. Avec le lockfile, `npm install` réinstalle exactement ce qui est noté dedans.

## Les commandes à connaître

| Commande | Effet |
|---|---|
| `npm install` | installe les dépendances en respectant le lockfile, et le met à jour si `package.json` a changé |
| `npm ci` | installation propre et strictement conforme au lockfile (supprime `node_modules` d'abord). Idéale en intégration continue |
| `npm run dev` | lance le script `dev` défini dans `package.json` (ici : le serveur Vite) |
| `npm install <paquet>` | ajoute une dépendance et met à jour `package.json` et le lockfile |

## Le piège classique

Supprimer `package-lock.json` pour "régler un souci d'installation". Cela fait repartir toutes les versions de zéro (dans les limites des `^`), et ce qui marchait chez un collègue peut ne plus marcher chez vous. Pendant la formation, ne supprimez jamais ce fichier.

## Questions fréquentes

**Quelle version de Node ?** Node 22 ou supérieur pour cette formation. `node -v` l'affiche.

**Le lockfile se commit-il ?** Oui, toujours, pour une application. C'est lui qui rend les installations reproductibles.

## À retenir

- Node exécute le JS, V8 le moteur, npm installe les paquets, npx lance un outil ponctuel
- `package.json` dit ce qui est autorisé, le lockfile dit ce qui est réellement installé
- On commit le lockfile et on ne le supprime pas pour dépanner
