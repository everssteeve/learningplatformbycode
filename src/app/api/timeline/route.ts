import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const perimetreId = searchParams.get("perimetreId")
  if (!perimetreId) return NextResponse.json({ error: "perimetreId requis" }, { status: 400 })

  const dateDebut = searchParams.get("dateDebut")
  const dateFin = searchParams.get("dateFin")

  const objets = await prisma.objetApprentissage.findMany({
    where: {
      perimetreId,
      OR: [
        { auteurId: session.user.id },
        { visibilite: "PARTAGE" },
        { visibilite: "ORGANISATION" }
      ],
      ...(dateDebut || dateFin ? {
        createdAt: {
          ...(dateDebut ? { gte: new Date(dateDebut) } : {}),
          ...(dateFin ? { lte: new Date(dateFin) } : {})
        }
      } : {})
    },
    include: {
      auteur: { select: { id: true, name: true } },
      liensSource: { include: { cible: { select: { id: true, type: true, titre: true } } } },
      liensCible: { include: { source: { select: { id: true, type: true, titre: true } } } },
    },
    orderBy: { createdAt: "asc" }
  })

  const syntheses = await prisma.synthese.findMany({
    where: {
      perimetreId,
      ...(dateDebut || dateFin ? {
        dateDebut: {
          ...(dateDebut ? { gte: new Date(dateDebut) } : {}),
        }
      } : {})
    },
    orderBy: { dateDebut: "asc" }
  })

  return NextResponse.json({ objets, syntheses })
}
