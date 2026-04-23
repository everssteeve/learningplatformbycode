import { Page } from "@playwright/test"

export async function signInAsTestUser(page: Page, email = "e2e-test@example.com") {
  await page.request.post("/api/test/signin", {
    data: { email, name: "E2E Test User" },
  })
  await page.reload()
}

export async function signIn(page: Page, email = "e2e-test@example.com") {
  await page.goto("/auth/signin")
  // Wait for React hydration: check that React fiber is attached to the input
  await page.waitForFunction(() => {
    const el = document.querySelector("#email")
    return el ? Object.keys(el).some((k) => k.startsWith("__reactFiber")) : false
  }, { timeout: 15000 })
  await page.locator("#email").fill(email)
  await page.locator('button[type="submit"]').click()
  await page.waitForURL(/dashboard/)
}

export async function cleanTestData(page: Page) {
  // Appel à une route de nettoyage si elle existe (optionnel)
  try {
    await page.request.delete("/api/test/cleanup")
  } catch {
    // ignore si la route n'existe pas
  }
}
