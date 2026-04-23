import { chromium, FullConfig } from "@playwright/test"

async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]?.use?.baseURL ?? "http://localhost:3002"
  const browser = await chromium.launch({ channel: "msedge" })
  const page = await browser.newPage({ baseURL })

  console.log("[global-setup] Pre-compiling routes...")

  // Public routes first
  for (const route of ["/", "/auth/signin"]) {
    try {
      console.log(`[global-setup] Loading ${route}...`)
      await page.goto(route, { waitUntil: "domcontentloaded", timeout: 360000 })
      console.log(`[global-setup] ${route} done`)
    } catch {
      console.log(`[global-setup] ${route} error (continuing)`)
    }
  }

  // Sign in to access authenticated routes
  try {
    console.log("[global-setup] Signing in for authenticated warmup...")
    await page.goto("/auth/signin", { waitUntil: "domcontentloaded", timeout: 60000 })
    await page.waitForFunction(
      () => {
        const el = document.querySelector("#email")
        return el ? Object.keys(el).some((k) => k.startsWith("__reactFiber")) : false
      },
      { timeout: 30000 }
    )
    await page.locator("#email").fill("warmup@example.com")
    await page.locator('button[type="submit"]').click()
    await page.waitForURL(/dashboard/, { timeout: 360000 })
    console.log("[global-setup] Signed in, warming authenticated routes...")

    for (const route of [
      "/dashboard",
      "/organisations",
      "/perimetres",
      "/objets/nouveau",
      "/timeline",
      "/syntheses",
      "/heritage",
      "/bibliotheque",
      "/meta-patterns",
      "/dashboard/macro",
      "/perimetres/warmup-dummy/export",
    ]) {
      try {
        console.log(`[global-setup] Loading ${route}...`)
        await page.goto(route, { waitUntil: "domcontentloaded", timeout: 360000 })
        console.log(`[global-setup] ${route} done`)
      } catch {
        console.log(`[global-setup] ${route} error (continuing)`)
      }
    }
  } catch (e) {
    console.log("[global-setup] Auth warmup failed:", e)
  }

  await browser.close()
  console.log("[global-setup] Warmup complete.")
}

export default globalSetup
