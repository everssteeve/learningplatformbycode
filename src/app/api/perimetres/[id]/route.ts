import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const perimetre = await prisma.perimetre.findUnique({
    where: { id: params.id },
    include: {
      membres: { include: { user: { select: { id: true, name: true, email: true } } } },
      organisation: true,
      parent: { select: { id: true, nom: true } },
      enfants: { select: { id: true, nom: true, statut: true } },
      _count: { select: { objets: true } }
    }
  })
  if (!perimetre) return NextResponse.json({ error: "Non trouvé" }, { status: 404 })
  return NextResponse.json(perimetre)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()
  const perimetre = await prisma.perimetre.update({
    where: { id: params.id },
    data: {
      nom: body.nom,
      description: body.description,
      enjeux: body.enjeux,
      intentions: body.intentions,
      contraintes: body.contraintes,
      contextInitial: body.contextInitial,
      statut: body.statut,
      charteAcceptee: body.charteAcceptee,
      charteAccepteeAt: body.charteAcceptee ? new Date() : undefined
    }
  })
  return NextResponse.json(perimetre)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  await prisma.perimetre.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
