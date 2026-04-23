import React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Button } from "@/components/ui/button"

// Mock de @radix-ui/react-slot pour éviter les erreurs d'import
jest.mock("@radix-ui/react-slot", () => ({
  Slot: ({ children, ...props }: any) => React.cloneElement(children, props),
}))

describe("Button", () => {
  it("se rend avec le texte", () => {
    render(<Button>Cliquer</Button>)
    expect(screen.getByRole("button", { name: "Cliquer" })).toBeInTheDocument()
  })

  it("applique le variant default", () => {
    render(<Button>Default</Button>)
    expect(screen.getByRole("button")).toHaveClass("bg-primary")
  })

  it("applique le variant outline", () => {
    render(<Button variant="outline">Outline</Button>)
    expect(screen.getByRole("button")).toHaveClass("border", "border-input")
  })

  it("applique le variant ghost", () => {
    render(<Button variant="ghost">Ghost</Button>)
    expect(screen.getByRole("button")).toHaveClass("hover:bg-accent")
  })

  it("applique le variant destructive", () => {
    render(<Button variant="destructive">Supprimer</Button>)
    expect(screen.getByRole("button")).toHaveClass("bg-destructive")
  })

  it("applique le variant secondary", () => {
    render(<Button variant="secondary">Sec</Button>)
    expect(screen.getByRole("button")).toHaveClass("bg-secondary")
  })

  it("applique le variant link", () => {
    render(<Button variant="link">Lien</Button>)
    expect(screen.getByRole("button")).toHaveClass("underline-offset-4")
  })

  it("applique la size sm", () => {
    render(<Button size="sm">Petit</Button>)
    expect(screen.getByRole("button")).toHaveClass("h-9")
  })

  it("applique la size lg", () => {
    render(<Button size="lg">Grand</Button>)
    expect(screen.getByRole("button")).toHaveClass("h-11")
  })

  it("applique la size icon", () => {
    render(<Button size="icon">I</Button>)
    expect(screen.getByRole("button")).toHaveClass("h-10", "w-10")
  })

  it("est désactivé quand disabled=true", () => {
    render(<Button disabled>Désactivé</Button>)
    expect(screen.getByRole("button")).toBeDisabled()
    expect(screen.getByRole("button")).toHaveClass("disabled:opacity-50")
  })

  it("déclenche onClick quand cliqué", async () => {
    const onClick = jest.fn()
    render(<Button onClick={onClick}>Clic</Button>)
    await userEvent.click(screen.getByRole("button"))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("ne déclenche pas onClick quand disabled", async () => {
    const onClick = jest.fn()
    render(<Button onClick={onClick} disabled>Clic</Button>)
    await userEvent.click(screen.getByRole("button"))
    expect(onClick).not.toHaveBeenCalled()
  })

  it("fusionne les className supplémentaires", () => {
    render(<Button className="ma-classe">X</Button>)
    expect(screen.getByRole("button")).toHaveClass("ma-classe")
  })
})
