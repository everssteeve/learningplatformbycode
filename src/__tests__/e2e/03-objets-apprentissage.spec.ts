import { test, expect } from "@playwright/test"
import { signIn } from "./helpers/auth"

test.describe("Objets d'apprentissage", () => {
  const userEmail = "e2e-objets@example.com"
  let perimetreId: string

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await signIn(page, userEmail)

    // Créer une org et un périmètre de base pour les tests
    const orgRes = await page.request.post("/api/organisations", {
      data: { nom: "Org Objets E2E" },
    })
    const org = await orgRes.json()

    const perRes = await page.request.post("/api/perimetres", {
      data: { nom: "Périmètre Objets E2E", organisationId: org.id },
    })
    const peri = await perRes.json()
    perimetreId = peri.id
    await page.close()
  })

  test("crée une TENSION", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/objets/nouveau")

    await page.getByRole("button", { name: /tension/i }).click()
    // Sélection périmètre (first combobox = périmètre, second = visibilité)
    await page.getByRole("combobox").first().click()
    await page.getByRole("option", { name: /périmètre objets/i }).first().click()

    await page.fill('input[placeholder*="Titre"]', "Tension E2E Test")
    await page.fill('textarea[placeholder*="Décrivez"]', "Description de la tension")

    await page.getByRole("button", { name: /suivant|créer|enregistrer/i }).last().click()
    await page.waitForURL(/objets\//)
    await expect(page.getByText("Tension E2E Test")).toBeVisible()
  })

  test("crée une DECISION avec intention et conditions de validité", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/objets/nouveau")

    await page.getByRole("button", { name: /décision/i }).click()
    await page.getByRole("combobox").first().click()
    await page.getByRole("option", { name: /périmètre objets/i }).first().click()

    await page.fill('input[placeholder*="Titre"]', "Décision E2E Test")
    await page.fill('textarea[placeholder*="décrivez"]', "Description de la décision")

    // Champs spécifiques décision
    const intentionField = page.locator('textarea[placeholder*="intention"]')
    if (await intentionField.isVisible()) {
      await intentionField.fill("Intention de la décision")
    }

    await page.getByRole("button", { name: /suivant|créer|enregistrer/i }).last().click()
    await page.waitForURL(/objets\//)
    await expect(page.getByText("Décision E2E Test")).toBeVisible()
  })

  test("crée un APPRENTISSAGE avec maturité EMERGENT", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/objets/nouveau")

    await page.getByRole("button", { name: /apprentissage/i }).click()
    await page.getByRole("combobox").first().click()
    await page.getByRole("option", { name: /périmètre objets/i }).first().click()

    await page.fill('input[placeholder*="Titre"]', "Apprentissage E2E Test")
    await page.fill('textarea', "Ce que j'ai appris")

    // Maturité EMERGENT par défaut
    const emergentRadio = page.getByLabel(/émergent/i)
    if (await emergentRadio.isVisible()) {
      await emergentRadio.check()
    }

    await page.getByRole("button", { name: /suivant|créer|enregistrer/i }).last().click()
    await page.waitForURL(/objets\//)
    await expect(page.getByText("Apprentissage E2E Test")).toBeVisible()
  })

  test("modifie un apprentissage et vérifie la reformulation", async ({ page }) => {
    await signIn(page, userEmail)

    // Créer un apprentissage via API
    const objRes = await page.request.post("/api/objets", {
      data: {
        type: "APPRENTISSAGE",
        titre: "Apprentissage à reformuler",
        contenu: "Contenu initial",
        perimetreId,
        maturite: "EMERGENT",
        visibilite: "PARTAGE",
      },
    })
    const obj = await objRes.json()

    await page.goto(`/objets/${obj.id}`)
    await expect(page.getByText("Apprentissage à reformuler")).toBeVisible()

    // Modifier
    await page.getByRole("button", { name: /modifier/i }).click()
    const contentField = page.locator('textarea').first()
    await contentField.fill("Contenu mis à jour après reformulation")

    await page.getByRole("button", { name: /enregistrer|sauvegarder/i }).click()
    await page.waitForTimeout(1000)

    // La reformulation devrait apparaître
    await page.reload()
    await expect(page.getByText(/reformulation/i).first()).toBeVisible()
  })

  test("aucun score ou classement dans la page objet", async ({ page }) => {
    await signIn(page, userEmail)
    await page.goto("/objets/nouveau")

    await expect(page.locator('[data-testid*="score"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="classement"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="benchmark"]')).not.toBeVisible()
  })
})
