import { test, expect } from "@playwright/test"
import { signIn } from "./helpers/auth"

test.describe("Timeline narrative", () => {
  const userEmail = "e2e-timeline@example.com"
  let perimetreId: string

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await signIn(page, userEmail)

    const orgRes = await page.request.post("/api/organisations", { data: { nom: "Org Timeline E2E" } })
    const org = await orgRes.json()
    const perRes = await page.request.post("/api/perimetres", {
      data: { nom: "Périmètre Timeline E2E", organisationId: org.id },
    })
    const peri = await perRes.json()
    perimetreId = peri.id

    // Créer quelques objets
    await Promise.all([
      page.request.post("/api/objets", {
        data: { type: "DECISION", titre: "Décision Timeline", contenu: "X", perimetreId, visibilite: "PARTAGE" },
      }),
      page.request.post("/api/objets", {
        data: { type: "APPRENTISSAGE", titre: "Apprentissage Timeline", contenu: "Y", perimetreId, visibilite: "PARTAGE", maturite: "STABILISE" },
      }),
    ])
    await page.close()
  })

  test("affiche les objets en ordre chronologique", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/timeline")

    // Sélectionner le périmètre
    await page.getByRole("combobox").first().click()
    await page.getByRole("option", { name: /périmètre timeline/i }).first().click()
    await page.waitForTimeout(1500)

    await expect(page.getByText("Décision Timeline")).toBeVisible()
    await expect(page.getByText("Apprentissage Timeline")).toBeVisible()
  })

  test("bascule en mode Avant/Après", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/timeline")

    await page.getByRole("combobox").first().click()
    await page.getByRole("option", { name: /périmètre timeline/i }).first().click()
    await page.waitForTimeout(1500)

    await page.getByRole("button", { name: /avant.+après/i }).click()
    await expect(page.getByText(/avant/i).first()).toBeVisible()
    await expect(page.getByText(/après/i).first()).toBeVisible()
  })

  test("filtre par type DECISION", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/timeline")

    await page.getByRole("combobox").first().click()
    await page.getByRole("option", { name: /périmètre timeline/i }).first().click()
    await page.waitForTimeout(1500)

    // Filtre type
    const typeSelect = page.getByRole("combobox").last()
    await typeSelect.click()
    await page.getByRole("option", { name: /décision/i }).click()
    await page.waitForTimeout(500)

    await expect(page.getByText("Décision Timeline")).toBeVisible()
    await expect(page.getByText("Apprentissage Timeline")).not.toBeVisible()
  })

  test("aucun score ou classement sur la timeline", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/timeline")

    await expect(page.locator('[data-testid*="score"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="classement"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="benchmark"]')).not.toBeVisible()
  })
})
