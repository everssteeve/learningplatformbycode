import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const perimetreId = searchParams.get("perimetreId")

  const syntheses = await prisma.synthese.findMany({
    where: { ...(perimetreId ? { perimetreId } : {}) },
    include: { perimetre: { select: { id: true, nom: true } } },
    orderBy: { dateDebut: "desc" }
  })
  return NextResponse.json(syntheses)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()
  const synthese = await prisma.synthese.create({
    data: {
      perimetreId: body.perimetreId,
      titre: body.titre,
      contenu: body.contenu,
      dateDebut: new Date(body.dateDebut),
      dateFin: new Date(body.dateFin),
      themes: body.themes ? JSON.stringify(body.themes) : null
    }
  })
  return NextResponse.json(synthese, { status: 201 })
}
