import { cn } from "@/lib/utils"

describe("cn", () => {
  it("fusionne des class names simples", () => {
    expect(cn("a", "b")).toBe("a b")
  })

  it("gère les classes conditionnelles (false exclu)", () => {
    expect(cn("a", false && "b", "c")).toBe("a c")
  })

  it("gère les classes conditionnelles (undefined exclu)", () => {
    expect(cn("a", undefined, "c")).toBe("a c")
  })

  it("résout les conflits Tailwind (dernière classe gagne)", () => {
    expect(cn("p-4", "p-6")).toBe("p-6")
  })

  it("résout les conflits de couleur Tailwind", () => {
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500")
  })

  it("gère un tableau vide", () => {
    expect(cn()).toBe("")
  })

  it("gère une seule classe", () => {
    expect(cn("solo")).toBe("solo")
  })

  it("gère les objets de classes conditionnelles", () => {
    expect(cn({ "font-bold": true, "font-normal": false })).toBe("font-bold")
  })
})
