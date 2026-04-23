import { test, expect } from "@playwright/test"
import { signIn } from "./helpers/auth"

test.describe("Héritage & Passation", () => {
  const userEmail = "e2e-heritage@example.com"
  let perimetreId: string

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await signIn(page, userEmail)

    const orgRes = await page.request.post("/api/organisations", { data: { nom: "Org Heritage E2E" } })
    const org = await orgRes.json()
    const perRes = await page.request.post("/api/perimetres", {
      data: {
        nom: "Périmètre Heritage E2E",
        organisationId: org.id,
        contextInitial: "Contexte initial de test",
        intentions: "Intentions de départ",
      },
    })
    const peri = await perRes.json()
    perimetreId = peri.id

    // Créer une décision avec intention
    await page.request.post("/api/objets", {
      data: {
        type: "DECISION", titre: "Décision Heritage Test",
        contenu: "Description", perimetreId,
        intention: "Pourquoi cette décision",
        visibilite: "PARTAGE",
      },
    })

    // Créer un apprentissage
    await page.request.post("/api/objets", {
      data: {
        type: "APPRENTISSAGE", titre: "Apprentissage Heritage Test",
        contenu: "Ce qu'on a appris", perimetreId,
        maturite: "STABILISE", visibilite: "PARTAGE",
      },
    })
    await page.close()
  })

  test("affiche le contexte initial dans /heritage", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/heritage")

    await page.getByRole("combobox").click()
    await page.getByRole("option", { name: /périmètre heritage/i }).first().click()
    await page.waitForTimeout(1500)

    await expect(page.getByText("Contexte initial de test")).toBeVisible()
  })

  test("affiche les décisions structurantes avec intention", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto(`/heritage?perimetreId=${perimetreId}`)
    await page.waitForTimeout(1500)

    await expect(page.getByText("Décision Heritage Test")).toBeVisible()
    await expect(page.getByText("Pourquoi cette décision")).toBeVisible()
  })

  test("affiche les apprentissages avec leur maturité", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto(`/heritage?perimetreId=${perimetreId}`)
    await page.waitForTimeout(1500)

    await expect(page.getByText("Apprentissage Heritage Test")).toBeVisible()
    await expect(page.getByText(/stabilisé/i)).toBeVisible()
  })

  test("génère un onboarding depuis la page heritage", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto(`/heritage?perimetreId=${perimetreId}`)
    await page.waitForTimeout(1500)

    const onboardingBtn = page.getByRole("button", { name: /onboarding/i })
    if (await onboardingBtn.isVisible()) {
      await onboardingBtn.click()
      // Soit redirect vers /onboarding, soit dialog
      await page.waitForTimeout(500)
      const isDialog = await page.getByRole("dialog").isVisible()
      const isRedirected = page.url().includes("/onboarding")
      expect(isDialog || isRedirected).toBeTruthy()
    }
  })

  test("aucun score ou classement dans la vue heritage", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/heritage")

    await expect(page.locator('[data-testid*="score"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="classement"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="benchmark"]')).not.toBeVisible()
  })
})
