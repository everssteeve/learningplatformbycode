import { test, expect } from "@playwright/test"
import { signIn } from "./helpers/auth"

test.describe("Export PDF narratif", () => {
  const userEmail = "e2e-export@example.com"
  let perimetreId: string

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await signIn(page, userEmail)

    const orgRes = await page.request.post("/api/organisations", { data: { nom: "Org Export E2E" } })
    const org = await orgRes.json()
    const perRes = await page.request.post("/api/perimetres", {
      data: {
        nom: "Périmètre Export E2E",
        organisationId: org.id,
        contextInitial: "Contexte export test",
      },
    })
    perimetreId = (await perRes.json()).id

    await page.request.post("/api/objets", {
      data: { type: "DECISION", titre: "Décision Export", contenu: "Contenu", perimetreId, visibilite: "PARTAGE" },
    })
    await page.request.post("/api/objets", {
      data: { type: "APPRENTISSAGE", titre: "Apprentissage Export", contenu: "Ce qu'on a appris", perimetreId, maturite: "STABILISE", visibilite: "PARTAGE" },
    })
    await page.close()
  })

  test("accède à la page export via le périmètre", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto(`/perimetres/${perimetreId}/export`)
    await page.waitForTimeout(5000)

    await expect(page.getByText("Périmètre Export E2E")).toBeVisible()
  })

  test("le contenu inclut le nom du périmètre", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto(`/perimetres/${perimetreId}/export`)
    await page.waitForTimeout(5000)

    await expect(page.getByText("Périmètre Export E2E")).toBeVisible()
  })

  test("le contenu inclut les décisions", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto(`/perimetres/${perimetreId}/export`)
    await page.waitForTimeout(5000)

    await expect(page.getByText("Décision Export")).toBeVisible()
  })

  test("le contenu inclut les apprentissages", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto(`/perimetres/${perimetreId}/export`)
    await page.waitForTimeout(5000)

    await expect(page.getByText("Apprentissage Export")).toBeVisible()
  })

  test("le bouton Imprimer est présent", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto(`/perimetres/${perimetreId}/export`)
    await page.waitForTimeout(5000)

    await expect(page.getByRole("button", { name: /imprimer/i })).toBeVisible()
  })

  test("la page timeline a le bouton Export PDF", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/timeline")

    await page.getByRole("combobox").first().click()
    await page.getByRole("option", { name: /périmètre export/i }).first().click()
    await page.waitForTimeout(1000)

    await expect(page.getByRole("link", { name: /export pdf/i })).toBeVisible()
  })
})
