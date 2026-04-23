import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()
  const synthese = await prisma.synthese.update({
    where: { id: params.id },
    data: {
      titre: body.titre,
      contenu: body.contenu,
      dateDebut: body.dateDebut ? new Date(body.dateDebut) : undefined,
      dateFin: body.dateFin ? new Date(body.dateFin) : undefined,
      themes: body.themes ? JSON.stringify(body.themes) : undefined
    }
  })
  return NextResponse.json(synthese)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  await prisma.synthese.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
