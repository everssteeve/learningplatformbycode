/**
 * @jest-environment node
 *
 * Tests d'intégration — /api/timeline
 */

const mockObjetFindMany = jest.fn()
const mockSyntheseFindMany = jest.fn()

jest.mock("@/lib/prisma", () => ({
  prisma: {
    objetApprentissage: {
      findMany: (...a: any[]) => mockObjetFindMany(...a),
    },
    synthese: {
      findMany: (...a: any[]) => mockSyntheseFindMany(...a),
    },
  },
}))

jest.mock("next-auth", () => ({
  getServerSession: jest.fn().mockResolvedValue({
    user: { id: "user-test", email: "test@example.com", name: "Test" },
  }),
}))
jest.mock("@/lib/auth", () => ({ authOptions: {} }))

import { GET } from "@/app/api/timeline/route"
import { NextRequest } from "next/server"

function makeReq(params: Record<string, string>): NextRequest {
  return new NextRequest("http://localhost/api/timeline?" + new URLSearchParams(params), {
    method: "GET",
  })
}

describe("GET /api/timeline", () => {
  beforeEach(() => jest.clearAllMocks())

  it("retourne 400 si perimetreId absent", async () => {
    const res = await GET(makeReq({}))
    expect(res.status).toBe(400)
  })

  it("retourne objets et synthèses du périmètre", async () => {
    const objets = [{ id: "o1", type: "DECISION", titre: "D1", createdAt: new Date("2024-01-15") }]
    const syntheses = [{ id: "s1", titre: "Synthèse 1", dateDebut: new Date("2024-01-01"), dateFin: new Date("2024-01-31") }]
    mockObjetFindMany.mockResolvedValue(objets)
    mockSyntheseFindMany.mockResolvedValue(syntheses)

    const res = await GET(makeReq({ perimetreId: "peri-1" }))
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.objets).toHaveLength(1)
    expect(data.syntheses).toHaveLength(1)
  })

  it("filtre par perimetreId dans la query", async () => {
    mockObjetFindMany.mockResolvedValue([])
    mockSyntheseFindMany.mockResolvedValue([])

    await GET(makeReq({ perimetreId: "peri-xyz" }))

    expect(mockObjetFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ perimetreId: "peri-xyz" })
      })
    )
  })

  it("filtre par dateDebut quand fournie", async () => {
    mockObjetFindMany.mockResolvedValue([])
    mockSyntheseFindMany.mockResolvedValue([])

    await GET(makeReq({ perimetreId: "peri-1", dateDebut: "2024-06-01" }))

    expect(mockObjetFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          createdAt: expect.objectContaining({ gte: expect.any(Date) })
        })
      })
    )
  })

  it("retourne 401 sans session", async () => {
    const { getServerSession } = require("next-auth")
    getServerSession.mockResolvedValueOnce(null)
    const res = await GET(makeReq({ perimetreId: "peri-1" }))
    expect(res.status).toBe(401)
  })
})
