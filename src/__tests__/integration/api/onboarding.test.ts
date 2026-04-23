/**
 * @jest-environment node
 *
 * Tests d'intégration — /api/onboarding
 *
 * L'API génère un contenu narratif depuis les artefacts du périmètre.
 * perimetre.findUnique retourne le périmètre + ses objets (DECISION/APPRENTISSAGE) inclus.
 */

const mockOnboardingFindMany = jest.fn()
const mockOnboardingCreate = jest.fn()
const mockPerimetreFind = jest.fn()

jest.mock("@/lib/prisma", () => ({
  prisma: {
    onboardingNarratif: {
      findMany: (...a: any[]) => mockOnboardingFindMany(...a),
      create: (...a: any[]) => mockOnboardingCreate(...a),
    },
    perimetre: {
      findUnique: (...a: any[]) => mockPerimetreFind(...a),
    },
  },
}))

jest.mock("next-auth", () => ({
  getServerSession: jest.fn().mockResolvedValue({
    user: { id: "user-test", email: "test@example.com", name: "Test" },
  }),
}))
jest.mock("@/lib/auth", () => ({ authOptions: {} }))

import { GET, POST } from "@/app/api/onboarding/route"
import { NextRequest } from "next/server"

function makeReq(method: string, body?: object, query?: Record<string, string>): NextRequest {
  const q = query ? "?" + new URLSearchParams(query) : ""
  return new NextRequest(`http://localhost/api/onboarding${q}`, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: { "Content-Type": "application/json" },
  })
}

const mockPerimetre = {
  id: "peri-1",
  nom: "Transformation Digitale",
  contextInitial: "Contexte de départ",
  enjeux: "Les enjeux",
  intentions: "Les intentions",
  contraintes: null,
  organisation: { nom: "Ma Corp" },
  objets: [
    { id: "d1", type: "DECISION", titre: "Décision 1", intention: "Pour avancer", maturite: null },
    { id: "a1", type: "APPRENTISSAGE", titre: "Apprentissage 1", maturite: "STABILISE", intention: null },
  ],
}

describe("POST /api/onboarding — génération automatique", () => {
  beforeEach(() => jest.clearAllMocks())

  it("génère du contenu narratif incluant le nom du périmètre", async () => {
    mockPerimetreFind.mockResolvedValue(mockPerimetre)
    mockOnboardingCreate.mockImplementation(async ({ data }: any) => ({
      id: "ob-1", ...data, perimetre: { id: "peri-1", nom: "Transformation Digitale" },
    }))

    const res = await POST(makeReq("POST", { perimetreId: "peri-1", rolesCibles: ["COACH"] }))
    const data = await res.json()

    expect(res.status).toBe(201)
    const call = mockOnboardingCreate.mock.calls[0][0]
    expect(call.data.contenu).toContain("Transformation Digitale")
  })

  it("inclut le contexte initial dans le contenu généré", async () => {
    mockPerimetreFind.mockResolvedValue(mockPerimetre)
    mockOnboardingCreate.mockImplementation(async ({ data }: any) => ({ id: "ob-2", ...data }))

    await POST(makeReq("POST", { perimetreId: "peri-1" }))

    const call = mockOnboardingCreate.mock.calls[0][0]
    expect(call.data.contenu).toContain("Contexte de départ")
  })

  it("inclut les décisions avec intention dans le contenu généré", async () => {
    mockPerimetreFind.mockResolvedValue(mockPerimetre)
    mockOnboardingCreate.mockImplementation(async ({ data }: any) => ({ id: "ob-3", ...data }))

    await POST(makeReq("POST", { perimetreId: "peri-1" }))

    const call = mockOnboardingCreate.mock.calls[0][0]
    expect(call.data.contenu).toContain("Décision 1")
    expect(call.data.contenu).toContain("Pour avancer")
  })

  it("inclut les apprentissages dans le contenu généré", async () => {
    mockPerimetreFind.mockResolvedValue(mockPerimetre)
    mockOnboardingCreate.mockImplementation(async ({ data }: any) => ({ id: "ob-3b", ...data }))

    await POST(makeReq("POST", { perimetreId: "peri-1" }))

    const call = mockOnboardingCreate.mock.calls[0][0]
    expect(call.data.contenu).toContain("Apprentissage 1")
    expect(call.data.contenu).toContain("STABILISE")
  })

  it("génère un titre automatique 'Onboarding — [nom]' si titre absent", async () => {
    mockPerimetreFind.mockResolvedValue(mockPerimetre)
    mockOnboardingCreate.mockImplementation(async ({ data }: any) => ({ id: "ob-4", ...data }))

    await POST(makeReq("POST", { perimetreId: "peri-1" }))

    const call = mockOnboardingCreate.mock.calls[0][0]
    expect(call.data.titre).toContain("Transformation Digitale")
  })

  it("retourne 404 si périmètre introuvable", async () => {
    mockPerimetreFind.mockResolvedValue(null)
    const res = await POST(makeReq("POST", { perimetreId: "inexistant" }))
    expect(res.status).toBe(404)
  })

  it("retourne 401 sans session", async () => {
    const { getServerSession } = require("next-auth")
    getServerSession.mockResolvedValueOnce(null)
    const res = await POST(makeReq("POST", { perimetreId: "peri-1" }))
    expect(res.status).toBe(401)
  })
})

describe("GET /api/onboarding", () => {
  beforeEach(() => jest.clearAllMocks())

  it("retourne la liste des onboardings", async () => {
    mockOnboardingFindMany.mockResolvedValue([{ id: "ob-1", titre: "Onboarding 1" }])
    const res = await GET(makeReq("GET"))
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data).toHaveLength(1)
  })

  it("filtre par perimetreId si fourni", async () => {
    mockOnboardingFindMany.mockResolvedValue([])
    await GET(makeReq("GET", undefined, { perimetreId: "peri-abc" }))
    expect(mockOnboardingFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { perimetreId: "peri-abc" },
      })
    )
  })

  it("retourne 401 sans session", async () => {
    const { getServerSession } = require("next-auth")
    getServerSession.mockResolvedValueOnce(null)
    const res = await GET(makeReq("GET"))
    expect(res.status).toBe(401)
  })
})
