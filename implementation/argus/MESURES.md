# Mesures (projet Argus du stagiaire)

Protocole commun, sauf mention contraire :

- build de production (`npm run build`), servi par `vite preview` sur le port 4173 ;
- Chromium 1.65.2 piloté par Playwright (script hors projet `measure.mjs`, qui lit les messages
  `console.count` émis par la page) ;
- chaque scénario part d'un chargement neuf de la page ;
- « 10 s » = 10 secondes après `page.goto`, ce qui couvre le rendu initial et 6 ticks du simulateur
  (t ≈ 1,5 / 3 / 4,5 / 6 / 7,5 / 9 s) ;
- la production n'a pas `StrictMode` doublé : les chiffres sont des rendus réels.

## TP4 : diagnostic (code du starter du jour 2 fusionné, sans correction)

### Étape 1 : ouverture de `/?rooms=20`

La page affiche 20 cartes (5 salles de démo dupliquées `#6` à `#20`). Aucune erreur de page.

### Étape 2 : compteurs `Render RoomCard` par tick (10 s)

| Scénario | Commits relevés | `Render RoomCard` par tick | Salles ayant reçu un événement par tick | Total `RoomCard` en 10 s | `estimateCompletion` en 10 s |
|---|---|---|---|---|---|
| `/?rooms=20` | montage + 6 ticks | **20** à chaque tick | **1** | 140 (7 par carte) | 140 |
| `/` (5 salles) | montage + 6 ticks | **5** à chaque tick | **1** | 35 (7 par carte : 7, 7, 7, 7, 7) | 35 |

Chronologie brute (5 salles) : t = 41, 1563, 3058, 4559, 6058, 7558, 9059 ms, chaque fois `RoomCard x5`
et `estimateCompletion x5`. Un tick = une salle reçoit un événement (simulateur), mais toutes les cartes
se rendent.
