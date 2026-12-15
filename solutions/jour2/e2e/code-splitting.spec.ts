import { expect, test } from "@playwright/test";

// Tests d'acceptation du TP6 : ils échouent tant que `StatsView` est importé
// statiquement, et passent une fois le code splitting en place.

test.describe("Code splitting (TP6)", () => {
  test("la vue Statistiques n'est téléchargée qu'au premier affichage", async ({ page }) => {
    // DEBRIEF TP6 : le test écoute les requêtes du navigateur. Il prouve que la vue n'est pas
    // demandée avant le clic, sans rien savoir de `lazy`. Le poids, c'est `npm run build` qui le
    // prouve.
    const statsRequests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("StatsView")) statsRequests.push(request.url());
    });

    await page.goto("/");
    await expect(page.getByRole("tab", { name: "Supervision" })).toBeVisible();
    expect(statsRequests).toHaveLength(0);

    await page.getByRole("tab", { name: "Statistiques" }).click();
    await expect(page.getByRole("heading", { name: "Statistiques de session" })).toBeVisible();
    expect(statsRequests.length).toBeGreaterThan(0);
  });

  test("un échec de chargement affiche le message de repli sans planter l'application", async ({ page }) => {
    // DEBRIEF TP6 : l'équivalent automatique de "Block request URL" dans l'onglet Network.
    await page.route(/StatsView/, (route) => route.abort());
    await page.goto("/");

    await page.getByRole("tab", { name: "Statistiques" }).click();

    await expect(page.getByRole("alert")).toHaveText("Impossible de charger cette vue.");
    await page.getByRole("tab", { name: "Supervision" }).click();
    await expect(page.getByRole("button", { name: /Le Tombeau Maudit/ })).toBeVisible();
  });
});
