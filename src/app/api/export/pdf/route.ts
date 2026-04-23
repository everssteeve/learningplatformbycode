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

  const perimetre = await prisma.perimetre.findUnique({
    where: { id: perimetreId },
    include: {
      organisation: true,
      membres: { include: { user: { select: { name: true } } } },
      objets: {
        include: {
          auteur: { select: { name: true } },
          liensSource: { include: { cible: { select: { type: true, titre: true } } } },
          reformulations: { orderBy: { createdAt: "asc" } }
        },
        orderBy: { createdAt: "asc" }
      },
      syntheses: { orderBy: { dateDebut: "asc" } }
    }
  })

  if (!perimetre) return NextResponse.json({ error: "Non trouvé" }, { status: 404 })

  // Retourne les données structurées pour génération PDF côté client
  return NextResponse.json(perimetre)
}
