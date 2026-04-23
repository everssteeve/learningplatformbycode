import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { encode } from "next-auth/jwt"

// Route de connexion de test — actif UNIQUEMENT en NODE_ENV=test
export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV !== "test") {
    return NextResponse.json({ error: "Non disponible" }, { status: 403 })
  }

  const body = await req.json()
  const email = body.email ?? "e2e-test@example.com"
  const name = body.name ?? "E2E Test User"

  // Créer ou récupérer l'utilisateur de test
  const user = await prisma.user.upsert({
    where: { email },
    create: { email, name },
    update: { name },
  })

  // Créer un JWT de session NextAuth
  const secret = process.env.NEXTAUTH_SECRET ?? "test-secret"
  const token = await encode({
    token: { sub: user.id, email: user.email, name: user.name },
    secret,
    maxAge: 3600,
  })

  const response = NextResponse.json({ success: true, userId: user.id })
  response.cookies.set("next-auth.session-token", token, {
    httpOnly: true,
    path: "/",
    maxAge: 3600,
    sameSite: "lax",
  })

  return response
}
