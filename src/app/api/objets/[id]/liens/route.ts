import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()

  const lien = await prisma.lienObjet.create({
    data: {
      sourceId: params.id,
      cibleId: body.cibleId,
      nature: body.nature,
      description: body.description
    },
    include: {
      source: { select: { id: true, type: true, titre: true } },
      cible: { select: { id: true, type: true, titre: true } }
    }
  })
  return NextResponse.json(lien, { status: 201 })
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const lienId = searchParams.get("lienId")
  if (!lienId) return NextResponse.json({ error: "lienId requis" }, { status: 400 })

  await prisma.lienObjet.delete({ where: { id: lienId } })
  return NextResponse.json({ success: true })
}
