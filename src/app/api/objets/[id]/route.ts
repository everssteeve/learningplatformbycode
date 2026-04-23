import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const objet = await prisma.objetApprentissage.findUnique({
    where: { id: params.id },
    include: {
      auteur: { select: { id: true, name: true, email: true } },
      perimetre: { select: { id: true, nom: true, organisationId: true } },
      liensSource: {
        include: { cible: { select: { id: true, type: true, titre: true, contenu: true } } }
      },
      liensCible: {
        include: { source: { select: { id: true, type: true, titre: true, contenu: true } } }
      },
      reformulations: { orderBy: { createdAt: "asc" } },
      metaPatterns: true
    }
  })
  if (!objet) return NextResponse.json({ error: "Non trouvé" }, { status: 404 })
  return NextResponse.json(objet)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()

  const existing = await prisma.objetApprentissage.findUnique({ where: { id: params.id } })
  if (!existing) return NextResponse.json({ error: "Non trouvé" }, { status: 404 })

  // Si c'est un apprentissage et que le contenu change → créer une reformulation
  if (existing.type === "APPRENTISSAGE" && body.contenu && body.contenu !== existing.contenu) {
    await prisma.reformulation.create({
      data: {
        objetId: params.id,
        contenu: existing.contenu,
        raison: body.raisonReformulation || "Mise à jour"
      }
    })
  }

  const objet = await prisma.objetApprentissage.update({
    where: { id: params.id },
    data: {
      titre: body.titre,
      contenu: body.contenu,
      visibilite: body.visibilite,
      intention: body.intention,
      conditionsValidite: body.conditionsValidite,
      raisonEtre: body.raisonEtre,
      maturite: body.maturite,
      statut: body.statut,
      hypotheseDepart: body.hypotheseDepart,
      resultats: body.resultats,
      periodeDebut: body.periodeDebut ? new Date(body.periodeDebut) : undefined,
      periodeFin: body.periodeFin ? new Date(body.periodeFin) : undefined,
    },
    include: {
      auteur: { select: { id: true, name: true, email: true } },
      reformulations: { orderBy: { createdAt: "asc" } },
      liensSource: true,
      liensCible: true
    }
  })
  return NextResponse.json(objet)
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  await prisma.objetApprentissage.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
