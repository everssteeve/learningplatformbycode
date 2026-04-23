import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const typeObjet = searchParams.get("typeObjet")

  const questions = await prisma.questionGuide.findMany({
    where: {
      actif: true,
      ...(typeObjet ? { OR: [{ typeObjet }, { typeObjet: "GENERAL" }] } : {})
    },
    orderBy: [{ typeObjet: "asc" }, { ordre: "asc" }]
  })
  return NextResponse.json(questions)
}
