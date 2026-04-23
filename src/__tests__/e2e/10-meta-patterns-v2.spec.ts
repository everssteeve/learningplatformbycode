import { test, expect } from "@playwright/test"
import { signIn } from "./helpers/auth"

test.describe("Méta-patterns (V2)", () => {
  const userEmail = "e2e-meta@example.com"

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await signIn(page, userEmail)
    await page.close()
  })

  test("crée un méta-pattern PATTERN_RECURRENT", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/meta-patterns")

    await page.getByRole("button", { name: /nouveau pattern/i }).click()

    // Type
    await page.getByRole("combobox").click()
    await page.getByRole("option", { name: /pattern récurrent/i }).click()

    await page.fill('input[placeholder*="Résistance"]', "Pattern Récurrent E2E")
    await page.fill('textarea', "Description du pattern récurrent")

    await page.getByRole("button", { name: /créer|enregistrer/i }).last().click()
    await page.waitForTimeout(1000)

    await expect(page.getByText("Pattern Récurrent E2E")).toBeVisible()
  })

  test("crée un méta-pattern ANGLE_MORT", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/meta-patterns")

    await page.getByRole("button", { name: /nouveau pattern/i }).click()

    await page.getByRole("combobox").click()
    await page.getByRole("option", { name: /angle mort/i }).click()

    await page.fill('input[placeholder*="Résistance"]', "Angle Mort E2E")
    await page.fill('textarea', "Description de l'angle mort")

    await page.getByRole("button", { name: /créer|enregistrer/i }).last().click()
    await page.waitForTimeout(1000)

    await expect(page.getByText("Angle Mort E2E")).toBeVisible()
  })

  test("les patterns sont groupés par type", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/meta-patterns")
    await page.waitForTimeout(1000)

    await expect(page.getByText(/pattern récurrent/i).first()).toBeVisible()
    await expect(page.getByText(/angle mort/i).first()).toBeVisible()
  })

  test("aucun score ou classement dans les méta-patterns", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/meta-patterns")

    await expect(page.locator('[data-testid*="score"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="classement"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="benchmark"]')).not.toBeVisible()
  })
})
