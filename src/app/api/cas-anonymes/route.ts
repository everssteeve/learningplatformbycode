import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const secteur = searchParams.get("secteur")
  const taille = searchParams.get("taille")
  const tag = searchParams.get("tag")

  const cas = await prisma.casAnonyme.findMany({
    where: {
      actif: true,
      ...(secteur ? { secteur } : {}),
      ...(taille ? { taille } : {}),
      ...(tag ? { tags: { contains: tag } } : {})
    },
    orderBy: { createdAt: "desc" }
  })
  return NextResponse.json(cas)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()
  const cas = await prisma.casAnonyme.create({
    data: {
      titre: body.titre,
      secteur: body.secteur,
      taille: body.taille,
      contexte: body.contexte,
      enjeux: body.enjeux,
      trajectoire: body.trajectoire,
      apprentissagesCles: body.apprentissagesCles,
      tags: JSON.stringify(body.tags || [])
    }
  })
  return NextResponse.json(cas, { status: 201 })
}
