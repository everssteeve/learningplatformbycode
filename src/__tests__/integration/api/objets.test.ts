/**
 * @jest-environment node
 *
 * Tests d'intégration — /api/objets
 */

const mockFindMany = jest.fn()
const mockFindUnique = jest.fn()
const mockCreate = jest.fn()
const mockUpdate = jest.fn()
const mockDelete = jest.fn()
const mockFindFirst = jest.fn()

const mockReformulationCreate = jest.fn()

jest.mock("@/lib/prisma", () => ({
  prisma: {
    objetApprentissage: {
      findMany: (...a: any[]) => mockFindMany(...a),
      findUnique: (...a: any[]) => mockFindUnique(...a),
      create: (...a: any[]) => mockCreate(...a),
      update: (...a: any[]) => mockUpdate(...a),
      delete: (...a: any[]) => mockDelete(...a),
      findFirst: (...a: any[]) => mockFindFirst(...a),
    },
    reformulation: {
      create: (...a: any[]) => mockReformulationCreate(...a),
    },
  },
}))

const mockSession = { user: { id: "user-test", email: "test@example.com", name: "Test" } }
jest.mock("next-auth", () => ({ getServerSession: jest.fn().mockResolvedValue(mockSession) }))
jest.mock("@/lib/auth", () => ({ authOptions: {} }))

import { GET, POST } from "@/app/api/objets/route"
import { PATCH } from "@/app/api/objets/[id]/route"
import { NextRequest } from "next/server"

function makeReq(method: string, body?: object, query?: Record<string, string>): NextRequest {
  const q = query ? "?" + new URLSearchParams(query) : ""
  return new NextRequest(`http://localhost/api/objets${q}`, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: { "Content-Type": "application/json" },
  })
}

function makeReqWithId(method: string, id: string, body?: object): NextRequest {
  return new NextRequest(`http://localhost/api/objets/${id}`, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: { "Content-Type": "application/json" },
  })
}

describe("POST /api/objets", () => {
  beforeEach(() => jest.clearAllMocks())

  it("crée une TENSION avec champs communs", async () => {
    const created = { id: "obj-1", type: "TENSION", titre: "Ma tension", contenu: "Desc" }
    mockCreate.mockResolvedValue(created)
    const res = await POST(makeReq("POST", {
      type: "TENSION", titre: "Ma tension", contenu: "Desc", perimetreId: "peri-1", visibilite: "PARTAGE"
    }))
    const data = await res.json()
    expect(res.status).toBe(201)
    expect(data.type).toBe("TENSION")
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ type: "TENSION", titre: "Ma tension" })
      })
    )
  })

  it("crée une DECISION avec intention + conditionsValidite + raisonEtre", async () => {
    const created = {
      id: "obj-2", type: "DECISION", titre: "La décision",
      intention: "Pourquoi", conditionsValidite: "Quand", raisonEtre: "Parce que"
    }
    mockCreate.mockResolvedValue(created)
    const res = await POST(makeReq("POST", {
      type: "DECISION", titre: "La décision", contenu: "Desc",
      perimetreId: "peri-1", intention: "Pourquoi",
      conditionsValidite: "Quand", raisonEtre: "Parce que"
    }))
    const data = await res.json()
    expect(res.status).toBe(201)
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          intention: "Pourquoi",
          conditionsValidite: "Quand",
          raisonEtre: "Parce que"
        })
      })
    )
  })

  it("crée un APPRENTISSAGE avec maturite EMERGENT quand fournie", async () => {
    const created = { id: "obj-3", type: "APPRENTISSAGE", maturite: "EMERGENT" }
    mockCreate.mockResolvedValue(created)
    await POST(makeReq("POST", {
      type: "APPRENTISSAGE", titre: "Mon apprentissage", contenu: "Ce que j'ai appris",
      perimetreId: "peri-1", maturite: "EMERGENT"
    }))
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ type: "APPRENTISSAGE", maturite: "EMERGENT" })
      })
    )
  })

  it("crée une EXPERIMENTATION avec statut EN_COURS et hypotheseDepart", async () => {
    const created = { id: "obj-4", type: "EXPERIMENTATION", statut: "EN_COURS" }
    mockCreate.mockResolvedValue(created)
    await POST(makeReq("POST", {
      type: "EXPERIMENTATION", titre: "Exp 1", contenu: "Desc",
      perimetreId: "peri-1", statut: "EN_COURS", hypotheseDepart: "Si X alors Y"
    }))
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ statut: "EN_COURS", hypotheseDepart: "Si X alors Y" })
      })
    )
  })

  it("retourne 401 sans session", async () => {
    const { getServerSession } = require("next-auth")
    getServerSession.mockResolvedValueOnce(null)
    const res = await POST(makeReq("POST", { type: "TENSION", titre: "T", contenu: "C", perimetreId: "p" }))
    expect(res.status).toBe(401)
  })
})

describe("GET /api/objets", () => {
  beforeEach(() => jest.clearAllMocks())

  it("filtre par perimetreId quand fourni", async () => {
    mockFindMany.mockResolvedValue([])
    await GET(makeReq("GET", undefined, { perimetreId: "peri-abc" }))
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ perimetreId: "peri-abc" })
      })
    )
  })

  it("filtre par type quand fourni", async () => {
    mockFindMany.mockResolvedValue([])
    await GET(makeReq("GET", undefined, { type: "DECISION" }))
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ type: "DECISION" })
      })
    )
  })
})

describe("PATCH /api/objets/[id]", () => {
  beforeEach(() => jest.clearAllMocks())

  it("modifie un APPRENTISSAGE et crée une Reformulation si contenu change", async () => {
    const existingObjet = {
      id: "obj-app", type: "APPRENTISSAGE",
      titre: "Ancien titre", contenu: "Ancien contenu", maturite: "EMERGENT"
    }
    mockFindUnique.mockResolvedValue(existingObjet)
    mockReformulationCreate.mockResolvedValue({ id: "ref-1", objetId: "obj-app", contenu: "Ancien contenu" })
    mockUpdate.mockResolvedValue({ ...existingObjet, contenu: "Nouveau contenu" })

    const res = await PATCH(
      makeReqWithId("PATCH", "obj-app", { contenu: "Nouveau contenu", raisonReformulation: "Mise à jour" }),
      { params: { id: "obj-app" } }
    )

    expect(res.status).toBe(200)
    expect(mockReformulationCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ objetId: "obj-app", contenu: "Ancien contenu" })
      })
    )
  })

  it("ne crée PAS de Reformulation si contenu inchangé", async () => {
    const existingObjet = {
      id: "obj-app2", type: "APPRENTISSAGE",
      titre: "Titre", contenu: "Contenu identique", maturite: "EMERGENT"
    }
    mockFindUnique.mockResolvedValue(existingObjet)
    mockUpdate.mockResolvedValue({ ...existingObjet, maturite: "STABILISE" })

    await PATCH(
      makeReqWithId("PATCH", "obj-app2", { maturite: "STABILISE", contenu: "Contenu identique" }),
      { params: { id: "obj-app2" } }
    )

    expect(mockReformulationCreate).not.toHaveBeenCalled()
  })
})
