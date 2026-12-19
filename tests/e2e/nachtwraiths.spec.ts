/*
 * File:        tests/e2e/nachtwraiths.spec.ts
 * Role:        Nachtwraiths in the wizard and the rules reader (French
 *              interface, playtest v1.20): the Amethyst Scholars origin, a
 *              Banshee recruited with her Spectral Touch, no random name
 *              button (the book has no name table) and the faction chapter
 *              of the reader.
 * Author:      Adrien Duclaud
 * Created:     2026-12-06
 * License:     MIT
 */

import { expect, test } from "@playwright/test";

test.use({ locale: "fr-FR" });

test("start an Amethyst Scholars warband", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Nouvelle bande" }).click();
  await page.getByLabel("Nom de la bande").fill("Le Glas de la Lune pâle");
  await page.getByRole("radio", { name: /Spectres de la Nuit/ }).check();
  await page.getByRole("button", { name: "Suivant" }).click();

  await page.getByRole("radio", { name: /Érudits d'améthyste/ }).check();
  await page.getByRole("button", { name: "Suivant" }).click();

  await page.getByRole("button", { name: "Recruter Banshee", exact: true }).click();
  const banshee = page.getByTestId("recruited-fighter").filter({ hasText: "Banshee" });
  await expect(banshee).toContainText("90 pa");
  // No name table in the book: the name field stays, the random name button is hidden.
  await expect(banshee.getByLabel("Nom")).toBeVisible();
  await expect(banshee.getByRole("button", { name: /Nom au hasard/ })).toHaveCount(0);

  await page.getByRole("button", { name: "Recruter Misérable des tombes", exact: true }).click();
  await expect(
    page.getByTestId("recruited-fighter").filter({ hasText: "Misérable des tombes" }),
  ).toContainText("30 pa");
});

test("the rules reader has the Nachtwraiths chapter and the v1.20 and v1.21 journals", async ({ page }) => {
  await page.goto("./#/rules/nachtwraiths");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Spectres de la Nuit");
  await expect(page.getByRole("heading", { name: /Hameau massacré/ })).toBeVisible();
  await page.goto("./#/rules/journal-1-20");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("v1.11 > v1.20");
  await page.goto("./#/rules/journal-1-21");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("v1.20 > v1.21");
});
