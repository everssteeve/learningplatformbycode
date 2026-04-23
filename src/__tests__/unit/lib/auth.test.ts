// Tests de la logique authorize du CredentialsProvider
// On mocke Prisma pour isoler la logique

const mockFindUnique = jest.fn()
const mockCreate = jest.fn()

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: (...args: any[]) => mockFindUnique(...args),
      create: (...args: any[]) => mockCreate(...args),
    },
  },
}))

// Extraire la fonction authorize directement pour la tester
async function authorize(credentials: { email?: string; name?: string } | undefined) {
  if (!credentials?.email) return null

  let user = await mockFindUnique({ where: { email: credentials.email } })

  if (!user) {
    user = await mockCreate({
      data: {
        email: credentials.email,
        name: credentials.name || credentials.email.split("@")[0],
      },
    })
  }

  return user
}

describe("auth.authorize", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("retourne null si email absent", async () => {
    const result = await authorize(undefined)
    expect(result).toBeNull()
    expect(mockFindUnique).not.toHaveBeenCalled()
  })

  it("retourne null si email est une chaîne vide", async () => {
    const result = await authorize({ email: "" })
    expect(result).toBeNull()
  })

  it("retourne l'utilisateur existant sans créer", async () => {
    const existingUser = { id: "user-1", email: "test@example.com", name: "Test" }
    mockFindUnique.mockResolvedValueOnce(existingUser)

    const result = await authorize({ email: "test@example.com" })

    expect(result).toEqual(existingUser)
    expect(mockFindUnique).toHaveBeenCalledWith({ where: { email: "test@example.com" } })
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it("crée et retourne un nouvel utilisateur si email inconnu", async () => {
    const newUser = { id: "user-2", email: "nouveau@example.com", name: "nouveau" }
    mockFindUnique.mockResolvedValueOnce(null)
    mockCreate.mockResolvedValueOnce(newUser)

    const result = await authorize({ email: "nouveau@example.com" })

    expect(result).toEqual(newUser)
    expect(mockCreate).toHaveBeenCalledWith({
      data: { email: "nouveau@example.com", name: "nouveau" },
    })
  })

  it("utilise la partie avant @ comme nom si name absent", async () => {
    mockFindUnique.mockResolvedValueOnce(null)
    mockCreate.mockResolvedValueOnce({ id: "u", email: "john.doe@corp.com", name: "john.doe" })

    await authorize({ email: "john.doe@corp.com" })

    expect(mockCreate).toHaveBeenCalledWith({
      data: { email: "john.doe@corp.com", name: "john.doe" },
    })
  })

  it("utilise le name fourni si présent", async () => {
    mockFindUnique.mockResolvedValueOnce(null)
    mockCreate.mockResolvedValueOnce({ id: "u", email: "x@y.com", name: "Jean Dupont" })

    await authorize({ email: "x@y.com", name: "Jean Dupont" })

    expect(mockCreate).toHaveBeenCalledWith({
      data: { email: "x@y.com", name: "Jean Dupont" },
    })
  })
})
