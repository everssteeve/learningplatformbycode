/**
 * @jest-environment node
 *
 * Tests d'intégration — /api/objets/[id]/liens
 */

const mockLienCreate = jest.fn()
const mockLienFindFirst = jest.fn()
const mockLienDelete = jest.fn()
const mockLienFindMany = jest.fn()

jest.mock("@/lib/prisma", () => ({
  prisma: {
    lienObjet: {
      create: (...a: any[]) => mockLienCreate(...a),
      findFirst: (...a: any[]) => mockLienFindFirst(...a),
      findMany: (...a: any[]) => mockLienFindMany(...a),
      delete: (...a: any[]) => mockLienDelete(...a),
    },
    objetApprentissage: {
      findUnique: jest.fn().mockResolvedValue({ id: "src", type: "TENSION" }),
    },
  },
}))

jest.mock("next-auth", () => ({
  getServerSession: jest.fn().mockResolvedValue({
    user: { id: "user-test", email: "test@example.com", name: "Test" },
  }),
}))
jest.mock("@/lib/auth", () => ({ authOptions: {} }))

import { POST, DELETE } from "@/app/api/objets/[id]/liens/route"
import { NextRequest } from "next/server"

function makeReq(method: string, body?: object, query?: Record<string, string>): NextRequest {
  const q = query ? "?" + new URLSearchParams(query) : ""
  return new NextRequest(`http://localhost/api/objets/src/liens${q}`, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: { "Content-Type": "application/json" },
  })
}

describe("POST /api/objets/[id]/liens", () => {
  beforeEach(() => jest.clearAllMocks())

  it("crée un lien GENERE", async () => {
    const lien = { id: "lien-1", sourceId: "src", cibleId: "cible-1", nature: "GENERE" }
    mockLienCreate.mockResolvedValue(lien)
    const res = await POST(makeReq("POST", { cibleId: "cible-1", nature: "GENERE" }), { params: { id: "src" } })
    const data = await res.json()
    expect(res.status).toBe(201)
    expect(data.nature).toBe("GENERE")
    expect(mockLienCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ sourceId: "src", cibleId: "cible-1", nature: "GENERE" })
      })
    )
  })

  it("crée un lien CONTREDIT", async () => {
    const lien = { id: "lien-2", sourceId: "src", cibleId: "cible-2", nature: "CONTREDIT" }
    mockLienCreate.mockResolvedValue(lien)
    const res = await POST(makeReq("POST", { cibleId: "cible-2", nature: "CONTREDIT" }), { params: { id: "src" } })
    expect(res.status).toBe(201)
    expect(mockLienCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ nature: "CONTREDIT" })
      })
    )
  })

  it("retourne 401 sans session", async () => {
    const { getServerSession } = require("next-auth")
    getServerSession.mockResolvedValueOnce(null)
    const res = await POST(makeReq("POST", { cibleId: "c", nature: "GENERE" }), { params: { id: "src" } })
    expect(res.status).toBe(401)
  })
})

describe("DELETE /api/objets/[id]/liens", () => {
  beforeEach(() => jest.clearAllMocks())

  it("supprime un lien par lienId", async () => {
    mockLienDelete.mockResolvedValue({ id: "lien-1" })
    const req = makeReq("DELETE", undefined, { lienId: "lien-1" })
    const res = await DELETE(req, { params: { id: "src" } })
    expect(res.status).toBe(200)
    expect(mockLienDelete).toHaveBeenCalledWith({ where: { id: "lien-1" } })
  })

  it("retourne 400 si lienId absent", async () => {
    const req = makeReq("DELETE")
    const res = await DELETE(req, { params: { id: "src" } })
    expect(res.status).toBe(400)
  })
})
