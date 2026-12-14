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
