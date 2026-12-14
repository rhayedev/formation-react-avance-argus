import { expect, test } from "@playwright/test";

test.beforeEach(async ({ request }) => {
  // Remet l'API mock à zéro (données et taux d'échec) avant chaque test.
  await request.get("/api/_reset");
});

test("le MJ sélectionne une salle et marque une énigme comme résolue", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /Le Tombeau Maudit/ }).click();
  await expect(page.getByRole("heading", { name: "Le Tombeau Maudit", level: 2 })).toBeVisible();

  const progress = page.getByRole("progressbar");
  await expect(progress).toHaveAttribute("aria-valuenow", "0");

  await page.getByRole("button", { name: "Marquer résolue" }).first().click();

  await expect(progress).toHaveAttribute("aria-valuenow", "33");
});
