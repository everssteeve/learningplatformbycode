import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const organisations = await prisma.organisation.findMany({
    include: {
      perimetres: {
        where: { parentId: null },
        include: { membres: { where: { userId: session.user.id } }, _count: { select: { objets: true } } }
      }
    },
    orderBy: { createdAt: "desc" }
  })
  return NextResponse.json(organisations)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()
  const org = await prisma.organisation.create({
    data: { nom: body.nom, description: body.description, contexte: body.contexte }
  })
  return NextResponse.json(org, { status: 201 })
}
