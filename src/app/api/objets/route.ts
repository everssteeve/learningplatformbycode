import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const perimetreId = searchParams.get("perimetreId")
  const type = searchParams.get("type")
  const visibilite = searchParams.get("visibilite")

  const objets = await prisma.objetApprentissage.findMany({
    where: {
      ...(perimetreId ? { perimetreId } : {}),
      ...(type ? { type } : {}),
      ...(visibilite ? { visibilite } : {}),
      OR: [
        { auteurId: session.user.id },
        { visibilite: "PARTAGE", perimetre: { membres: { some: { userId: session.user.id } } } },
        { visibilite: "ORGANISATION" }
      ]
    },
    include: {
      auteur: { select: { id: true, name: true, email: true } },
      liensSource: { include: { cible: { select: { id: true, type: true, titre: true } } } },
      liensCible: { include: { source: { select: { id: true, type: true, titre: true } } } },
      reformulations: { orderBy: { createdAt: "desc" } },
      _count: { select: { reformulations: true } }
    },
    orderBy: { createdAt: "desc" }
  })
  return NextResponse.json(objets)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()

  const objet = await prisma.objetApprentissage.create({
    data: {
      type: body.type,
      titre: body.titre,
      contenu: body.contenu,
      visibilite: body.visibilite || "PARTAGE",
      perimetreId: body.perimetreId,
      auteurId: session.user.id,
      intention: body.intention,
      conditionsValidite: body.conditionsValidite,
      raisonEtre: body.raisonEtre,
      maturite: body.maturite,
      statut: body.statut,
      hypotheseDepart: body.hypotheseDepart,
      resultats: body.resultats,
      periodeDebut: body.periodeDebut ? new Date(body.periodeDebut) : null,
      periodeFin: body.periodeFin ? new Date(body.periodeFin) : null,
    },
    include: {
      auteur: { select: { id: true, name: true, email: true } },
      liensSource: true,
      liensCible: true,
      reformulations: true
    }
  })
  return NextResponse.json(objet, { status: 201 })
}
