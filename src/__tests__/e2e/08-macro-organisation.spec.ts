import { test, expect } from "@playwright/test"
import { signIn } from "./helpers/auth"

test.describe("Vue macro organisation", () => {
  const userEmail = "e2e-macro@example.com"

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await signIn(page, userEmail)

    const orgRes = await page.request.post("/api/organisations", { data: { nom: "Org Macro E2E" } })
    const org = await orgRes.json()
    const perRes = await page.request.post("/api/perimetres", {
      data: { nom: "Périmètre Macro E2E", organisationId: org.id },
    })
    const perimetreId = (await perRes.json()).id

    // Créer des objets variés
    await Promise.all([
      page.request.post("/api/objets", {
        data: { type: "TENSION", titre: "Tension Macro", contenu: "T", perimetreId, visibilite: "ORGANISATION" },
      }),
      page.request.post("/api/objets", {
        data: { type: "APPRENTISSAGE", titre: "App Macro Emergent", contenu: "A", perimetreId, maturite: "EMERGENT", visibilite: "ORGANISATION" },
      }),
      page.request.post("/api/objets", {
        data: { type: "APPRENTISSAGE", titre: "App Macro Stabilise", contenu: "B", perimetreId, maturite: "STABILISE", visibilite: "ORGANISATION" },
      }),
    ])
    await page.close()
  })

  test("affiche les compteurs par type", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/dashboard/macro")
    await page.waitForTimeout(2000)

    // La page doit afficher des chiffres pour chaque type
    await expect(page.getByText(/tensions/i).first()).toBeVisible()
    await expect(page.getByText(/apprentissages/i).first()).toBeVisible()
    await expect(page.getByText(/décisions/i).first()).toBeVisible()
  })

  test("affiche la répartition par maturité des apprentissages", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/dashboard/macro")
    await page.waitForTimeout(2000)

    await expect(page.getByText(/émergents/i).first()).toBeVisible()
    await expect(page.getByText(/stabilisés/i).first()).toBeVisible()
  })

  test("affiche la liste des périmètres", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/dashboard/macro")
    await page.waitForTimeout(2000)

    await expect(page.getByText("Périmètre Macro E2E").first()).toBeVisible()
  })

  test("filtre par organisation", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/dashboard/macro")
    await page.waitForTimeout(2000)

    await page.getByRole("combobox").click()
    await page.getByRole("option", { name: "Org Macro E2E" }).first().click()
    await page.waitForTimeout(500)

    await expect(page.getByText("Périmètre Macro E2E").first()).toBeVisible()
  })

  test("LIGNE ROUGE — aucun score, classement ou benchmark dans le DOM", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/dashboard/macro")
    await page.waitForTimeout(2000)

    await expect(page.locator('[data-testid*="score"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="classement"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="benchmark"]')).not.toBeVisible()

    // Vérifier l'absence de texte interdit
    const content = await page.textContent("body")
    expect(content).not.toMatch(/benchmark|classement|score|performance.*%/i)
    expect(content).not.toContain("Top ")
    expect(content).not.toContain("Meilleur ")
  })
})
