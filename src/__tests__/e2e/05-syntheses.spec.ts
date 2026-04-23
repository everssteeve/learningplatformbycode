import { test, expect } from "@playwright/test"
import { signIn } from "./helpers/auth"

test.describe("Synthèses de période", () => {
  const userEmail = "e2e-syntheses@example.com"
  let perimetreId: string

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await signIn(page, userEmail)

    const orgRes = await page.request.post("/api/organisations", { data: { nom: "Org Syntheses E2E" } })
    const org = await orgRes.json()
    const perRes = await page.request.post("/api/perimetres", {
      data: { nom: "Périmètre Syntheses E2E", organisationId: org.id },
    })
    perimetreId = (await perRes.json()).id
    await page.close()
  })

  test("crée une synthèse et la retrouve dans /syntheses", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/syntheses")

    await page.getByRole("button", { name: /nouvelle synthèse/i }).click()

    // Sélectionner périmètre
    await page.getByRole("combobox").first().click()
    await page.getByRole("option", { name: /périmètre syntheses/i }).first().click()

    await page.fill('input[placeholder*="Synthèse"]', "Synthèse E2E Janvier")
    await page.fill('input[type="date"]', "2024-01-01")
    await page.locator('input[type="date"]').last().fill("2024-01-31")
    await page.fill('textarea', "Contenu narratif de la synthèse de test.")

    await page.getByRole("button", { name: /créer|enregistrer/i }).last().click()
    await page.waitForTimeout(1000)

    await expect(page.getByText("Synthèse E2E Janvier")).toBeVisible()
  })

  test("modifie le contenu d'une synthèse", async ({ page }) => {
    await signIn(page, userEmail)

    // Créer une synthèse via API
    await page.request.post("/api/syntheses", {
      data: {
        perimetreId,
        titre: "Synthèse à modifier",
        contenu: "Contenu initial",
        dateDebut: "2024-02-01",
        dateFin: "2024-02-29",
      },
    })

    await page.goto("/syntheses")
    await page.waitForTimeout(500)

    await page.getByRole("button", { name: /modifier/i }).first().click()

    const textarea = page.locator("textarea").first()
    await textarea.clear()
    await textarea.fill("Contenu mis à jour")
    await page.getByRole("button", { name: /enregistrer/i }).click()
    await page.waitForTimeout(500)

    await expect(page.getByText("Contenu mis à jour")).toBeVisible()
  })

  test("supprime une synthèse", async ({ page }) => {
    await signIn(page, userEmail)

    await page.request.post("/api/syntheses", {
      data: {
        perimetreId,
        titre: "Synthèse à supprimer E2E",
        contenu: "À supprimer",
        dateDebut: "2024-03-01",
        dateFin: "2024-03-31",
      },
    })

    await page.goto("/syntheses")
    await page.waitForTimeout(500)
    await expect(page.getByText("Synthèse à supprimer E2E")).toBeVisible()

    // Supprimer
    page.on("dialog", dialog => dialog.accept())
    await page.getByRole("button", { name: /supprimer/i }).first().click()
    await page.waitForTimeout(500)

    await expect(page.getByText("Synthèse à supprimer E2E")).not.toBeVisible()
  })
})
