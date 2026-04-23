import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const perimetreId = searchParams.get("perimetreId")

  const archives = await prisma.archivageNarratif.findMany({
    where: perimetreId ? { perimetreId } : {},
    include: { perimetre: { select: { id: true, nom: true } } },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(archives)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()
  const { perimetreId, titre, recit, periodeDebut, periodeFin, apprentissagesCles, decisionsCles } = body

  if (!perimetreId || !titre || !recit) {
    return NextResponse.json({ error: "perimetreId, titre et recit sont requis" }, { status: 400 })
  }

  const archive = await prisma.archivageNarratif.create({
    data: {
      perimetreId,
      titre,
      recit,
      periodeDebut: periodeDebut ? new Date(periodeDebut) : null,
      periodeFin: periodeFin ? new Date(periodeFin) : null,
      apprentissagesCles: apprentissagesCles ? JSON.stringify(apprentissagesCles) : null,
      decisionsCles: decisionsCles ? JSON.stringify(decisionsCles) : null,
    },
    include: { perimetre: { select: { id: true, nom: true } } },
  })

  return NextResponse.json(archive, { status: 201 })
}
