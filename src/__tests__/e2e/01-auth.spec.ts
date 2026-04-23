import { test, expect } from "@playwright/test"

test.describe("Authentification", () => {
  test("/ redirige vers /auth/signin sans session", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveURL(/auth\/signin/)
  })

  test("/dashboard sans session redirige vers /auth/signin", async ({ page }) => {
    await page.goto("/dashboard")
    await expect(page).toHaveURL(/auth\/signin/)
  })

  test("connexion avec email redirige vers /dashboard", async ({ page }) => {
    await page.goto("/auth/signin")
    await page.fill('#email', "e2e-auth-test@example.com")
    await page.click('[type="submit"]')
    await page.waitForURL(/dashboard/)
    await expect(page).toHaveURL(/dashboard/)
  })

  test("déconnexion redirige vers /auth/signin", async ({ page }) => {
    // Connexion d'abord
    await page.goto("/auth/signin")
    await page.fill('#email', "e2e-auth-test2@example.com")
    await page.click('[type="submit"]')
    await page.waitForURL(/dashboard/)

    // Déconnexion
    const logoutBtn = page.getByRole("button", { name: /déconnecter/i })
    await logoutBtn.click()
    await page.waitForURL(/auth\/signin/)
    await expect(page).toHaveURL(/auth\/signin/)
  })
})
