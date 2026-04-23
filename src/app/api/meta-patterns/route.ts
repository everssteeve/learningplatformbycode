import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const patterns = await prisma.metaPattern.findMany({
    include: {
      objets: {
        select: { id: true, type: true, titre: true, perimetreId: true }
      }
    },
    orderBy: { createdAt: "desc" }
  })
  return NextResponse.json(patterns)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()
  const pattern = await prisma.metaPattern.create({
    data: {
      nom: body.nom,
      description: body.description,
      type: body.type,
      objets: body.objetIds ? {
        connect: body.objetIds.map((id: string) => ({ id }))
      } : undefined
    }
  })
  return NextResponse.json(pattern, { status: 201 })
}
