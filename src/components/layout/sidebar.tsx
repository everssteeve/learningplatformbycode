"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Building2, FolderOpen, BarChart2, Users, Library, LogOut, Brain, GitBranch, CalendarDays, LayoutGrid, FileText, Archive, Columns, Map, Menu, X } from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

const navItems = [
  { href: "/dashboard", label: "Tableau de bord", icon: BarChart2, exact: true },
  { href: "/organisations", label: "Organisations", icon: Building2 },
  { href: "/perimetres", label: "Périmètres", icon: FolderOpen },
  { href: "/timeline", label: "Timeline narrative", icon: CalendarDays },
  { href: "/syntheses", label: "Synthèses", icon: FileText },
  { href: "/heritage", label: "Héritage & Passation", icon: GitBranch },
  { href: "/onboarding", label: "Onboarding narratif", icon: Users },
  { href: "/dashboard/macro", label: "Vue macro", icon: LayoutGrid },
  { href: "/meta-patterns", label: "Méta-apprentissages", icon: Brain },
  { href: "/lectures-croisees", label: "Lectures croisées", icon: Columns },
  { href: "/archivage", label: "Archivage narratif", icon: Archive },
  { href: "/bibliotheque", label: "Bibliothèque de cas", icon: Library },
  { href: "/parcours", label: "Parcours de lecture", icon: Map },
]

function SidebarContent({ onNavClick }: { onNavClick?: () => void }) {
  const pathname = usePathname()
  const { data: session } = useSession()

  return (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground text-xs font-bold">MO</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold leading-tight">Mémoire</h1>
            <p className="text-xs text-muted-foreground">Organisationnelle</p>
          </div>
        </div>
      </div>

      <Separator />

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Navigation principale">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              onClick={onNavClick}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <Separator />

      <div className="p-4">
        {session?.user && (
          <div className="mb-3">
            <p className="text-xs font-medium truncate">{session.user.name}</p>
            <p className="text-xs text-muted-foreground truncate">{session.user.email}</p>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-muted-foreground"
          onClick={() => signOut({ callbackUrl: "/auth/signin" })}
        >
          <LogOut className="h-4 w-4 mr-2" aria-hidden="true" />
          Se déconnecter
        </Button>
      </div>
    </div>
  )
}

export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 min-h-screen border-r bg-card shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile hamburger button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-card border shadow-sm"
        onClick={() => setMobileOpen(true)}
        aria-label="Ouvrir le menu de navigation"
        aria-expanded={mobileOpen}
        aria-controls="mobile-nav"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        id="mobile-nav"
        className={cn(
          "lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-card border-r shadow-lg transition-transform duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Menu de navigation mobile"
      >
        <button
          className="absolute top-4 right-4 p-1 rounded-md hover:bg-accent"
          onClick={() => setMobileOpen(false)}
          aria-label="Fermer le menu"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <SidebarContent onNavClick={() => setMobileOpen(false)} />
      </aside>
    </>
  )
}
