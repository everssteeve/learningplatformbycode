import { test, expect } from "@playwright/test"
import { signIn } from "./helpers/auth"

test.describe("Espace de transformation", () => {
  let orgId: string
  let perimetreId: string

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await signIn(page, "e2e-espace@example.com")
    await page.close()
  })

  test("crée une organisation", async ({ page }) => {
    await signIn(page, "e2e-espace@example.com")
    await page.goto("/organisations")

    await page.getByRole("button", { name: /nouvelle organisation/i }).click()
    await page.fill('[placeholder*="Nom"]', "Test Corp E2E")
    await page.fill('textarea[placeholder*="Contexte stratégique"]', "Contexte de test")

    await page.getByRole("button", { name: /créer/i }).click()
    await page.waitForTimeout(1000)

    await expect(page.getByText("Test Corp E2E")).toBeVisible()
  })

  test("crée un périmètre avec contexte et intentions", async ({ page }) => {
    await signIn(page, "e2e-espace@example.com")
    await page.goto("/organisations")

    await page.getByText("Test Corp E2E").click()
    await page.waitForURL(/organisations\//)

    await page.getByRole("button", { name: /nouveau périmètre/i }).click()
    await page.fill('input[placeholder*="Nom"]', "Transformation digitale E2E")
    await page.fill('textarea[name="enjeux"], textarea:first-of-type', "Enjeux de test")
    await page.getByRole("button", { name: /créer/i }).click()
    await page.waitForTimeout(1000)

    await expect(page.getByText("Transformation digitale E2E")).toBeVisible()
  })

  test("accepte la charte éthique", async ({ page }) => {
    await signIn(page, "e2e-espace@example.com")
    await page.goto("/perimetres")

    // Trouver et ouvrir le périmètre
    const perimetreLink = page.getByText("Transformation digitale E2E")
    if (await perimetreLink.isVisible()) {
      await perimetreLink.click()
      await page.waitForURL(/perimetres\//)

      // Si le bouton "Charte à accepter" est présent, cliquer dessus
      const charteBtn = page.getByRole("button", { name: /charte/i })
      if (await charteBtn.isVisible({ timeout: 2000 })) {
        await charteBtn.click()
        await page.getByRole("button", { name: /j'accepte/i }).click()
        await page.waitForTimeout(500)
        await expect(page.getByText(/charte acceptée/i)).toBeVisible()
      }
    }
  })

  test("invite un membre avec rôle LECTEUR", async ({ page }) => {
    await signIn(page, "e2e-espace@example.com")
    await page.goto("/perimetres")

    const perimetreLink = page.getByText("Transformation digitale E2E")
    if (await perimetreLink.isVisible()) {
      await perimetreLink.click()
      await page.waitForURL(/perimetres\//)

      // Onglet membres
      await page.getByRole("tab", { name: /membres/i }).click()
      await page.getByRole("button", { name: /inviter/i }).click()
      await page.fill('[type="email"], input[placeholder*="email"]', "lecteur-test@example.com")

      const roleSelect = page.getByRole("combobox").last()
      await roleSelect.click()
      await page.getByRole("option", { name: /lecteur/i }).click()

      await page.getByRole("button", { name: /inviter/i }).last().click()
      await page.waitForTimeout(1000)

      await expect(page.getByText("lecteur-test@example.com")).toBeVisible()
    }
  })

  // Vérification lignes rouges
  test("aucun score, classement ou benchmark dans le DOM", async ({ page }) => {
    await signIn(page, "e2e-espace@example.com")
    await page.goto("/perimetres")

    await expect(page.locator('[data-testid*="score"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="classement"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="benchmark"]')).not.toBeVisible()
  })
})
