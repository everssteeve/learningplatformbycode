import { test, expect } from "@playwright/test"
import { signIn } from "./helpers/auth"

test.describe("Visibilité & Rôles", () => {
  const coachEmail = "e2e-coach-vis@example.com"
  const lecteurEmail = "e2e-lecteur-vis@example.com"
  let perimetreId: string
  let objetPriveId: string
  let objetPartageId: string
  let objetOrgId: string

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await signIn(page, coachEmail)

    const orgRes = await page.request.post("/api/organisations", { data: { nom: "Org Visibilite E2E" } })
    const org = await orgRes.json()
    const perRes = await page.request.post("/api/perimetres", {
      data: { nom: "Périmètre Visibilite E2E", organisationId: org.id },
    })
    const peri = await perRes.json()
    perimetreId = peri.id

    // Ajouter le lecteur comme membre
    await page.request.post(`/api/perimetres/${perimetreId}/membres`, {
      data: { email: lecteurEmail, role: "LECTEUR" },
    })

    // Créer les 3 objets
    const priveRes = await page.request.post("/api/objets", {
      data: { type: "TENSION", titre: "Objet PRIVE Test", contenu: "X", perimetreId, visibilite: "PRIVE" },
    })
    objetPriveId = (await priveRes.json()).id

    const partageRes = await page.request.post("/api/objets", {
      data: { type: "HYPOTHESE", titre: "Objet PARTAGE Test", contenu: "Y", perimetreId, visibilite: "PARTAGE" },
    })
    objetPartageId = (await partageRes.json()).id

    const orgRes2 = await page.request.post("/api/objets", {
      data: { type: "DECISION", titre: "Objet ORGANISATION Test", contenu: "Z", perimetreId, visibilite: "ORGANISATION" },
    })
    objetOrgId = (await orgRes2.json()).id

    await page.close()
  })

  test("objet PRIVE non visible par le lecteur", async ({ page }) => {
    await signIn(page, lecteurEmail)
    const res = await page.request.get("/api/objets?perimetreId=" + perimetreId)
    const objets = await res.json()
    const ids = objets.map((o: any) => o.id)
    expect(ids).not.toContain(objetPriveId)
  })

  test("objet PARTAGE visible par le lecteur membre du périmètre", async ({ page }) => {
    await signIn(page, lecteurEmail)
    const res = await page.request.get("/api/objets?perimetreId=" + perimetreId)
    const objets = await res.json()
    const ids = objets.map((o: any) => o.id)
    expect(ids).toContain(objetPartageId)
  })

  test("objet ORGANISATION visible même sans être membre", async ({ page }) => {
    // Utiliser un user sans lien avec le périmètre
    await signIn(page, "e2e-externe@example.com")
    const res = await page.request.get("/api/objets")
    const objets = await res.json()
    const ids = objets.map((o: any) => o.id)
    expect(ids).toContain(objetOrgId)
  })

  test("objet PRIVE visible par son auteur", async ({ page }) => {
    await signIn(page, coachEmail)
    const res = await page.request.get("/api/objets?perimetreId=" + perimetreId)
    const objets = await res.json()
    const ids = objets.map((o: any) => o.id)
    expect(ids).toContain(objetPriveId)
  })

  test("aucun score ou classement dans la vue visibilité", async ({ page }) => {
    await signIn(page, coachEmail)
    await page.goto("/perimetres")
    await expect(page.locator('[data-testid*="score"]')).not.toBeVisible()
    await expect(page.locator('[data-testid*="classement"]')).not.toBeVisible()
  })
})
