import { expect, test } from "@playwright/test";

// Tests d'acceptation du TP8 : ils échouent tant que l'application utilise l'état
// local et le simulateur du jour 2, et passent une fois TanStack Query branché.

test.beforeEach(async ({ request }) => {
  await request.get("/api/_reset");
});

test("affiche un état de chargement puis la liste des salles", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("status")).toHaveText("Chargement des salles…");
  await expect(page.getByRole("button", { name: /Le Tombeau Maudit/ })).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0);
});

test("un indice envoyé apparaît dans le fil d'événements", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Le Vaisseau Fantôme/ }).click();

  const input = page.getByPlaceholder(/envoyer un indice/i);
  await input.fill("Regardez sous le tapis");
  await page.getByRole("button", { name: "Envoyer" }).click();

  await expect(page.getByText("Indice : Regardez sous le tapis")).toBeVisible();
});

test("la progression change immédiatement, avant la réponse du serveur (mise à jour optimiste)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Le Tombeau Maudit/ }).click();

  // La réponse du PATCH est retardée de 2 s : sans mise à jour optimiste, l'UI resterait à 0 %.
  await page.route(/\/puzzles\//, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await route.continue();
  });

  await page.getByRole("button", { name: "Marquer résolue" }).first().click();

  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "33", {
    timeout: 500,
  });
});

test("en cas d'échec serveur, l'énigme revient à son état précédent et un message s'affiche", async ({
  page,
  request,
}) => {
  await request.get("/api/_chaos?rate=1");
  await page.goto("/");
  await page.getByRole("button", { name: /Le Tombeau Maudit/ }).click();

  await page.getByRole("button", { name: "Marquer résolue" }).first().click();

  await expect(page.getByRole("alert")).toContainText("la modification a été annulée");
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  await expect(page.getByRole("button", { name: "Marquer résolue" })).toHaveCount(3);
});
