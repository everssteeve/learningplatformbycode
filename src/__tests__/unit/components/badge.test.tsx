import React from "react"
import { render, screen } from "@testing-library/react"
import { Badge } from "@/components/ui/badge"

describe("Badge", () => {
  it("se rend avec le texte fourni", () => {
    render(<Badge>Contenu test</Badge>)
    expect(screen.getByText("Contenu test")).toBeInTheDocument()
  })

  it("applique le variant par défaut", () => {
    const { container } = render(<Badge>Default</Badge>)
    expect(container.firstChild).toHaveClass("bg-primary")
  })

  it("applique le variant secondary", () => {
    const { container } = render(<Badge variant="secondary">Sec</Badge>)
    expect(container.firstChild).toHaveClass("bg-secondary")
  })

  it("applique le variant destructive", () => {
    const { container } = render(<Badge variant="destructive">Err</Badge>)
    expect(container.firstChild).toHaveClass("bg-destructive")
  })

  it("applique le variant outline", () => {
    const { container } = render(<Badge variant="outline">Out</Badge>)
    expect(container.firstChild).toHaveClass("text-foreground")
    expect(container.firstChild).not.toHaveClass("bg-primary")
  })

  it("applique le variant tension (rouge)", () => {
    const { container } = render(<Badge variant="tension">Tension</Badge>)
    expect(container.firstChild).toHaveClass("bg-red-100", "text-red-800")
  })

  it("applique le variant hypothese (bleu)", () => {
    const { container } = render(<Badge variant="hypothese">Hyp</Badge>)
    expect(container.firstChild).toHaveClass("bg-blue-100", "text-blue-800")
  })

  it("applique le variant decision (violet)", () => {
    const { container } = render(<Badge variant="decision">Dec</Badge>)
    expect(container.firstChild).toHaveClass("bg-purple-100", "text-purple-800")
  })

  it("applique le variant experimentation (ambre)", () => {
    const { container } = render(<Badge variant="experimentation">Exp</Badge>)
    expect(container.firstChild).toHaveClass("bg-amber-100", "text-amber-800")
  })

  it("applique le variant apprentissage (vert)", () => {
    const { container } = render(<Badge variant="apprentissage">App</Badge>)
    expect(container.firstChild).toHaveClass("bg-green-100", "text-green-800")
  })

  it("applique le variant emergent (jaune)", () => {
    const { container } = render(<Badge variant="emergent">Ém</Badge>)
    expect(container.firstChild).toHaveClass("bg-yellow-100", "text-yellow-800")
  })

  it("applique le variant stabilise (vert)", () => {
    const { container } = render(<Badge variant="stabilise">Stab</Badge>)
    expect(container.firstChild).toHaveClass("bg-green-100", "text-green-800")
  })

  it("applique le variant remis_en_question (orange)", () => {
    const { container } = render(<Badge variant="remis_en_question">REQ</Badge>)
    expect(container.firstChild).toHaveClass("bg-orange-100", "text-orange-800")
  })

  it("fusionne les className supplémentaires", () => {
    const { container } = render(<Badge className="custom-class">X</Badge>)
    expect(container.firstChild).toHaveClass("custom-class")
  })
})
