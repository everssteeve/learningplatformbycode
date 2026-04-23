import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const organisationId = searchParams.get("organisationId")

  const perimetres = await prisma.perimetre.findMany({
    where: {
      ...(organisationId ? { organisationId } : {}),
      OR: [
        { membres: { some: { userId: session.user.id } } },
        { objets: { some: { visibilite: "ORGANISATION" } } }
      ]
    },
    include: {
      membres: { include: { user: { select: { id: true, name: true, email: true } } } },
      organisation: { select: { id: true, nom: true } },
      _count: { select: { objets: true } },
      enfants: { select: { id: true, nom: true } }
    },
    orderBy: { createdAt: "desc" }
  })
  return NextResponse.json(perimetres)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()

  const perimetre = await prisma.perimetre.create({
    data: {
      nom: body.nom,
      description: body.description,
      enjeux: body.enjeux,
      intentions: body.intentions,
      contraintes: body.contraintes,
      contextInitial: body.contextInitial,
      organisationId: body.organisationId,
      parentId: body.parentId || null,
      membres: {
        create: { userId: session.user.id, role: "COACH" }
      }
    },
    include: { membres: true, organisation: true }
  })
  return NextResponse.json(perimetre, { status: 201 })
}
