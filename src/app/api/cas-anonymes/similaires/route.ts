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

  // Récupérer les tags des objets du périmètre (via leurs titres et contenus — on extrait des mots-clés)
  const objets = await prisma.objetApprentissage.findMany({
    where: { perimetreId },
    select: { titre: true, contenu: true },
  })

  // Mots-clés du périmètre : mots de plus de 4 lettres dans titres et contenus
  const perimetreWords = new Set(
    objets
      .flatMap(o => [o.titre, o.contenu ?? ""].join(" ").toLowerCase().split(/\s+/))
      .filter(w => w.length > 4)
  )

  // Récupérer les cas actifs
  const casList = await prisma.casAnonyme.findMany({
    where: { actif: true },
    select: { id: true, titre: true, secteur: true, taille: true, contexte: true, enjeux: true, trajectoire: true, apprentissagesCles: true, tags: true },
  })

  // Scorer chaque cas par nombre de tags en commun avec les mots-clés du périmètre
  const scored = casList
    .map(cas => {
      let tags: string[] = []
      try { tags = JSON.parse(cas.tags ?? "[]") } catch { /* empty */ }
      const matchCount = tags.filter(tag => perimetreWords.has(tag.toLowerCase())).length
      return { ...cas, matchCount }
    })
    .filter(c => c.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount)
    .slice(0, 3)
    .map(({ matchCount: _, ...cas }) => cas)  // ne pas exposer le score

  return NextResponse.json(scored)
}
