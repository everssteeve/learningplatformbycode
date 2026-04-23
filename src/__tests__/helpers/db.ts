import { PrismaClient } from "@prisma/client"

// Client Prisma de test pointant vers une base SQLite de test dédiée
const TEST_DB_URL = "file:./test.db"

let testPrisma: PrismaClient

export function getTestPrisma(): PrismaClient {
  if (!testPrisma) {
    testPrisma = new PrismaClient({
      datasources: { db: { url: TEST_DB_URL } },
    })
  }
  return testPrisma
}

// Mock du module @/lib/prisma pour pointer vers la base de test
jest.mock("@/lib/prisma", () => ({
  prisma: getTestPrisma(),
}))

// Mock de next-auth getServerSession — retourne un user de test par défaut
export const mockSession = {
  user: { id: "test-user-id", email: "test@example.com", name: "Test User" },
  expires: new Date(Date.now() + 86400000).toISOString(),
}

jest.mock("next-auth", () => ({
  getServerSession: jest.fn().mockResolvedValue(mockSession),
}))

export async function cleanDb() {
  const prisma = getTestPrisma()
  // Ordre de suppression respectant les FK
  await prisma.lienObjet.deleteMany()
  await prisma.reformulation.deleteMany()
  await prisma.objetApprentissage.deleteMany()
  await prisma.synthese.deleteMany()
  await prisma.onboardingNarratif.deleteMany()
  await prisma.archivageNarratif.deleteMany()
  await prisma.perimetreMembre.deleteMany()
  await prisma.perimetre.deleteMany()
  await prisma.organisation.deleteMany()
  await prisma.metaPattern.deleteMany()
  await prisma.casAnonyme.deleteMany()
  await prisma.questionGuide.deleteMany()
  await prisma.session.deleteMany()
  await prisma.account.deleteMany()
  await prisma.user.deleteMany()
}

export async function seedTestUser() {
  const prisma = getTestPrisma()
  return prisma.user.upsert({
    where: { id: "test-user-id" },
    create: { id: "test-user-id", email: "test@example.com", name: "Test User" },
    update: {},
  })
}

export async function disconnectTestDb() {
  if (testPrisma) {
    await testPrisma.$disconnect()
  }
}
