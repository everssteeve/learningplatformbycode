import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const body = await req.json()

  // Vérifie ou crée l'utilisateur cible
  let targetUser = await prisma.user.findUnique({ where: { email: body.email } })
  if (!targetUser) {
    targetUser = await prisma.user.create({
      data: { email: body.email, name: body.nom || body.email.split("@")[0] }
    })
  }

  const membre = await prisma.perimetreMembre.upsert({
    where: { perimetreId_userId: { perimetreId: params.id, userId: targetUser.id } },
    update: { role: body.role },
    create: { perimetreId: params.id, userId: targetUser.id, role: body.role || "LECTEUR" }
  })
  return NextResponse.json(membre, { status: 201 })
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const userId = searchParams.get("userId")
  if (!userId) return NextResponse.json({ error: "userId requis" }, { status: 400 })

  await prisma.perimetreMembre.deleteMany({
    where: { perimetreId: params.id, userId }
  })
  return NextResponse.json({ success: true })
}
