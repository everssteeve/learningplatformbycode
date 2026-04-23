/**
 * @jest-environment node
 *
 * Tests d'intégration — /api/organisations
 *
 * Ces tests utilisent un mock Prisma (pas une vraie base) pour isoler la logique API.
 */

// Mocks avant les imports
const mockFindMany = jest.fn()
const mockFindUnique = jest.fn()
const mockCreate = jest.fn()
const mockUpdate = jest.fn()
const mockDelete = jest.fn()

jest.mock("@/lib/prisma", () => ({
  prisma: {
    organisation: {
      findMany: (...a: any[]) => mockFindMany(...a),
      findUnique: (...a: any[]) => mockFindUnique(...a),
      create: (...a: any[]) => mockCreate(...a),
      update: (...a: any[]) => mockUpdate(...a),
      delete: (...a: any[]) => mockDelete(...a),
    },
  },
}))

jest.mock("next-auth", () => ({
  getServerSession: jest.fn().mockResolvedValue({
    user: { id: "user-test", email: "test@example.com", name: "Test" },
  }),
}))

jest.mock("@/lib/auth", () => ({ authOptions: {} }))

import { GET, POST } from "@/app/api/organisations/route"
import { NextRequest } from "next/server"

function makeReq(method: string, body?: object, params?: Record<string, string>): NextRequest {
  const url = `http://localhost/api/organisations${params ? "?" + new URLSearchParams(params) : ""}`
  return new NextRequest(url, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: { "Content-Type": "application/json" },
  })
}

describe("GET /api/organisations", () => {
  beforeEach(() => jest.clearAllMocks())

  it("retourne une liste vide si aucune organisation", async () => {
    mockFindMany.mockResolvedValue([])
    const res = await GET(makeReq("GET"))
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data).toEqual([])
  })

  it("retourne la liste des organisations", async () => {
    const orgs = [{ id: "org-1", nom: "Test Corp", description: null, createdAt: new Date() }]
    mockFindMany.mockResolvedValue(orgs)
    const res = await GET(makeReq("GET"))
    const data = await res.json()
    expect(data).toHaveLength(1)
    expect(data[0].nom).toBe("Test Corp")
  })
})

describe("POST /api/organisations", () => {
  beforeEach(() => jest.clearAllMocks())

  it("crée une organisation avec nom, description, contexte", async () => {
    const created = { id: "org-new", nom: "Ma Org", description: "Desc", contexte: "Ctx" }
    mockCreate.mockResolvedValue(created)
    const res = await POST(makeReq("POST", { nom: "Ma Org", description: "Desc", contexte: "Ctx" }))
    const data = await res.json()
    expect(res.status).toBe(201)
    expect(data.nom).toBe("Ma Org")
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ nom: "Ma Org" }) })
    )
  })

  it("retourne 401 si pas de session", async () => {
    const { getServerSession } = require("next-auth")
    getServerSession.mockResolvedValueOnce(null)
    const res = await POST(makeReq("POST", { nom: "Org" }))
    expect(res.status).toBe(401)
  })
})
