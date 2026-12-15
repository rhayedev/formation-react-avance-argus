/**
 * Introduction à Playwright, à écrire avec le groupe en fin de journée.
 *
 * Cours jour 2, §4.6. FAQ jour 2, Q24.
 */
import { expect, test } from "@playwright/test";

test("le MJ sélectionne une salle et marque une énigme comme résolue", async ({ page }) => {
  await page.goto("/");

  // DEBRIEF TP7 : mêmes requêtes par rôle que RTL, mais dans un vrai navigateur.
  await page.getByRole("button", { name: /Le Tombeau Maudit/ }).click();
  await expect(page.getByRole("heading", { name: "Le Tombeau Maudit", level: 2 })).toBeVisible();

  const progress = page.getByRole("progressbar");
  await expect(progress).toHaveAttribute("aria-valuenow", "0");

  await page.getByRole("button", { name: "Marquer résolue" }).first().click();

  // DEBRIEF TP7 : aucun `sleep`. L'assertion réessaie jusqu'à réussir ou expirer. 33 = 1 énigme
  // sur 3. Ce seul test traverse tout : contexte, liste, hook, barre. On en garde peu, ils sont
  // plus lents.
  await expect(progress).toHaveAttribute("aria-valuenow", "33");
});
