import { expect, test } from "@playwright/test";

// TP7, démonstration guidée : parcours du maître du jeu.
test("le MJ sélectionne une salle et marque une énigme comme résolue", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /Le Tombeau Maudit/ }).click();
  await expect(page.getByRole("heading", { name: "Le Tombeau Maudit", level: 2 })).toBeVisible();

  await page.getByRole("button", { name: "Marquer résolue" }).first().click();

  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "33");
});
