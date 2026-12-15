# Fiche - Playwright : les tests end-to-end

**En une phrase** : un test end-to-end pilote un vrai navigateur pour valider un parcours complet (ouvrir l'application, cliquer, vérifier le résultat), en ciblant les éléments par rôle accessible et en attendant automatiquement les états asynchrones.

## Définitions

- **End-to-end (E2E)** : test d'un parcours complet dans un vrai navigateur, par opposition à un composant isolé dans jsdom.
- **`page`** : l'onglet piloté par Playwright.
- **Locator** : description d'un élément (`page.getByRole(...)`), évaluée au moment de l'action ou de l'assertion.
- **Attente automatique (auto-wait)** : Playwright attend qu'un élément soit présent et utilisable avant d'agir, sans délai fixe.

## Exemple

```ts
import { test, expect } from "@playwright/test";

test("le MJ sélectionne une salle et marque une énigme comme résolue", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /Le Tombeau Maudit/ }).click();
  await expect(page.getByRole("heading", { name: "Le Tombeau Maudit", level: 2 })).toBeVisible();

  await page.getByRole("button", { name: "Marquer résolue" }).first().click();

  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "33");
});
```

Comme RTL (fiche 44), Playwright cible par **rôle accessible** plutôt que par sélecteur CSS fragile.

## Mise en place dans le starter

| Étape | Commande ou fichier |
|---|---|
| Télécharger le navigateur de test (une fois, dès le début du jour 2 : les tests du TP6 en ont besoin) | `npx playwright install chromium` |
| Configuration : URL de base et commande qui démarre l'application | `playwright.config.ts` |
| Lancer les tests du dossier `e2e/` | `npm run e2e` |
| Déboguer un test en mode interactif | `npx playwright test --ui` |

L'installation du navigateur doit être faite **avant** le premier test E2E, sinon Playwright signale qu'il ne trouve pas l'exécutable.

## Quand écrire un test E2E

Pour les **parcours critiques**, ceux qui, s'ils cassent, bloquent réellement l'utilisateur. Les E2E sont plus lents et plus coûteux à maintenir que les tests de composants : on en écrit **peu** (pyramide, fiche 41).

## Le piège classique

**Utiliser des délais fixes** (`page.waitForTimeout(2000)`) : lents quand tout va bien, insuffisants quand la machine est chargée. On s'appuie sur les assertions `expect(...)`, qui **réessayent** jusqu'à ce que la condition soit vraie (ou jusqu'au délai maximal).

Autre piège : des tests qui **partagent un état** côté serveur (une API de test dont les données changent). Si plusieurs tests s'exécutent en parallèle sur la même API simulée, ils se perturbent : prévoir des données indépendantes, ou exécuter les tests concernés en série (`--workers=1`).

## Questions fréquentes

**Playwright, Cypress ou Selenium ?** Playwright et Cypress partagent les mêmes idées. Playwright est enseigné ici ; ce qui est appris se transpose.

**Peut-on enregistrer un test ?** Oui : `npx playwright codegen` génère du code à partir de vos clics, utile comme point de départ à retravailler.

## À retenir

- E2E : un vrai navigateur, un parcours complet, peu de tests
- Cibler par rôle accessible, laisser l'auto-wait faire son travail
- Installer le navigateur avant le premier test
- Pas de délai fixe, et attention aux tests qui partagent un état
