import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const archive = await prisma.archivageNarratif.findUnique({
    where: { id: params.id },
    include: { perimetre: { select: { id: true, nom: true } } },
  })

  if (!archive) return NextResponse.json({ error: "Non trouvé" }, { status: 404 })
  return NextResponse.json(archive)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()
  const { titre, recit, periodeDebut, periodeFin, apprentissagesCles, decisionsCles } = body

  const archive = await prisma.archivageNarratif.update({
    where: { id: params.id },
    data: {
      ...(titre !== undefined && { titre }),
      ...(recit !== undefined && { recit }),
      ...(periodeDebut !== undefined && { periodeDebut: periodeDebut ? new Date(periodeDebut) : null }),
      ...(periodeFin !== undefined && { periodeFin: periodeFin ? new Date(periodeFin) : null }),
      ...(apprentissagesCles !== undefined && { apprentissagesCles: JSON.stringify(apprentissagesCles) }),
      ...(decisionsCles !== undefined && { decisionsCles: JSON.stringify(decisionsCles) }),
    },
    include: { perimetre: { select: { id: true, nom: true } } },
  })

  return NextResponse.json(archive)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  await prisma.archivageNarratif.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
