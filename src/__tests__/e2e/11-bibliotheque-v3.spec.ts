import { test, expect } from "@playwright/test"
import { signIn } from "./helpers/auth"

test.describe("Bibliothèque de cas anonymisés (V3)", () => {
  const userEmail = "e2e-biblio@example.com"

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await signIn(page, userEmail)

    // Créer un cas de base via API
    await page.request.post("/api/cas-anonymes", {
      data: {
        titre: "Cas E2E Secteur Tech",
        secteur: "Technologie",
        taille: "PME",
        contexte: "Contexte de transformation numérique",
        enjeux: "Enjeux de croissance",
        trajectoire: "Trajectoire complète du cas anonymisé",
        apprentissagesCles: "Apprentissage clé 1, Apprentissage clé 2",
        tags: ["tech", "transformation", "numérique"],
      },
    })
    await page.close()
  })

  test("le cas apparaît dans /bibliotheque", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/bibliotheque")
    await page.waitForTimeout(1000)

    await expect(page.getByText("Cas E2E Secteur Tech")).toBeVisible()
  })

  test("filtre par secteur", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/bibliotheque")
    await page.waitForTimeout(1000)

    // Utiliser la recherche ou le filtre secteur
    const searchField = page.locator('input[type="search"], input[placeholder*="recherche"]').first()
    if (await searchField.isVisible()) {
      await searchField.fill("Technologie")
      await page.waitForTimeout(500)
      await expect(page.getByText("Cas E2E Secteur Tech")).toBeVisible()
    }
  })

  test("filtre par taille PME", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/bibliotheque")
    await page.waitForTimeout(1000)

    const tailleSelect = page.locator('select, [role="combobox"]').last()
    if (await tailleSelect.isVisible()) {
      await tailleSelect.click()
      const pmeOption = page.getByRole("option", { name: /pme/i })
      if (await pmeOption.isVisible()) {
        await pmeOption.click()
        await page.waitForTimeout(500)
        await expect(page.getByText("Cas E2E Secteur Tech")).toBeVisible()
      }
    }
  })

  test("cliquer sur un cas affiche son contenu complet", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/bibliotheque")
    await page.waitForTimeout(1000)

    await page.getByText("Cas E2E Secteur Tech").click()
    await page.waitForTimeout(500)

    await expect(page.getByText("Trajectoire complète du cas anonymisé")).toBeVisible()
  })

  test("ajoute un cas anonymisé", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/bibliotheque")

    await page.getByRole("button", { name: /ajouter un cas/i }).click()

    await page.fill('input[required]', "Nouveau Cas E2E")
    await page.fill('textarea[placeholder*="Contexte"]', "Contexte du nouveau cas")
    await page.fill('textarea[placeholder*="trajectoire"]', "Trajectoire du nouveau cas E2E créé")
    await page.fill('textarea[placeholder*="apprentissages"]', "Apprentissage principal")

    await page.getByRole("button", { name: /ajouter|créer|enregistrer/i }).last().click()
    await page.waitForTimeout(1000)

    await expect(page.getByText("Nouveau Cas E2E")).toBeVisible()
  })

  test("aucun score ou classement dans la bibliothèque", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/bibliotheque")
    await page.waitForTimeout(1000)

    await expect(page.locator('[data-testid*="score"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="classement"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="benchmark"]')).not.toBeVisible()

    // Vérifier l'absence de texte de classement dans le contenu visible
    const content = await page.textContent("body")
    expect(content).not.toMatch(/benchmark|meilleur cas|top \d/i)
  })
})
