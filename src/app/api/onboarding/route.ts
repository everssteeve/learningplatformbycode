import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const perimetreId = searchParams.get("perimetreId")

  const onboardings = await prisma.onboardingNarratif.findMany({
    where: { ...(perimetreId ? { perimetreId } : {}) },
    include: { perimetre: { select: { id: true, nom: true } } },
    orderBy: { createdAt: "desc" }
  })
  return NextResponse.json(onboardings)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()

  // Génère automatiquement le contenu narratif depuis les artefacts du périmètre
  const perimetre = await prisma.perimetre.findUnique({
    where: { id: body.perimetreId },
    include: {
      organisation: true,
      objets: {
        where: { type: { in: ["DECISION", "APPRENTISSAGE"] } },
        orderBy: { createdAt: "asc" },
        take: 10
      }
    }
  })

  if (!perimetre) return NextResponse.json({ error: "Périmètre non trouvé" }, { status: 404 })

  // Construction narrative automatique
  let contenuNarratif = `## Bienvenue dans ${perimetre.nom}\n\n`
  contenuNarratif += `**Organisation :** ${perimetre.organisation.nom}\n\n`

  if (perimetre.contextInitial) {
    contenuNarratif += `### Contexte de départ\n${perimetre.contextInitial}\n\n`
  }
  if (perimetre.enjeux) {
    contenuNarratif += `### Enjeux\n${perimetre.enjeux}\n\n`
  }
  if (perimetre.intentions) {
    contenuNarratif += `### Intentions initiales\n${perimetre.intentions}\n\n`
  }

  const decisions = perimetre.objets.filter(o => o.type === "DECISION")
  if (decisions.length > 0) {
    contenuNarratif += `### Décisions structurantes\n`
    decisions.forEach(d => {
      contenuNarratif += `- **${d.titre}**${d.intention ? ` — *${d.intention}*` : ""}\n`
    })
    contenuNarratif += "\n"
  }

  const apprentissages = perimetre.objets.filter(o => o.type === "APPRENTISSAGE")
  if (apprentissages.length > 0) {
    contenuNarratif += `### Apprentissages clés\n`
    apprentissages.forEach(a => {
      contenuNarratif += `- **${a.titre}** *(${a.maturite || "EMERGENT"})*\n`
    })
    contenuNarratif += "\n"
  }

  const onboarding = await prisma.onboardingNarratif.create({
    data: {
      perimetreId: body.perimetreId,
      titre: body.titre || `Onboarding — ${perimetre.nom}`,
      contenu: body.contenu || contenuNarratif,
      rolesCibles: JSON.stringify(body.rolesCibles || ["COACH", "LECTEUR"])
    }
  })
  return NextResponse.json(onboarding, { status: 201 })
}
