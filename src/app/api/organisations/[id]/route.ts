import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const org = await prisma.organisation.findUnique({
    where: { id: params.id },
    include: { perimetres: { include: { membres: true, _count: { select: { objets: true } } } } }
  })
  if (!org) return NextResponse.json({ error: "Non trouvé" }, { status: 404 })
  return NextResponse.json(org)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()
  const org = await prisma.organisation.update({
    where: { id: params.id },
    data: { nom: body.nom, description: body.description, contexte: body.contexte }
  })
  return NextResponse.json(org)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  await prisma.organisation.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
