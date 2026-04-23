"use client"

import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { AlertCircle, Lightbulb, TrendingUp, FlaskConical, BookOpen, Building2, FolderOpen, ArrowRight } from "lucide-react"
import Link from "next/link"

interface DashboardStats {
  organisations: number
  perimetres: number
  objets: { type: string; count: number }[]
}

const typeConfig = {
  TENSION: {
    label: "Tensions",
    icon: AlertCircle,
    bgVar: "var(--color-tension-bg)",
    textVar: "var(--color-tension-text)",
    href: "/perimetres",
  },
  HYPOTHESE: {
    label: "Hypothèses",
    icon: Lightbulb,
    bgVar: "var(--color-hypothese-bg)",
    textVar: "var(--color-hypothese-text)",
    href: "/perimetres",
  },
  DECISION: {
    label: "Décisions",
    icon: TrendingUp,
    bgVar: "var(--color-decision-bg)",
    textVar: "var(--color-decision-text)",
    href: "/perimetres",
  },
  EXPERIMENTATION: {
    label: "Expérimentations",
    icon: FlaskConical,
    bgVar: "var(--color-experimentation-bg)",
    textVar: "var(--color-experimentation-text)",
    href: "/perimetres",
  },
  APPRENTISSAGE: {
    label: "Apprentissages",
    icon: BookOpen,
    bgVar: "var(--color-apprentissage-bg)",
    textVar: "var(--color-apprentissage-text)",
    href: "/perimetres",
  },
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      try {
        const [orgsRes, perimetresRes, objetsRes] = await Promise.all([
          fetch("/api/organisations"),
          fetch("/api/perimetres"),
          fetch("/api/objets"),
        ])
        const orgs = await orgsRes.json()
        const perimetres = await perimetresRes.json()
        const objets = await objetsRes.json()

        const objectsByType = (["TENSION", "HYPOTHESE", "DECISION", "EXPERIMENTATION", "APPRENTISSAGE"] as const).map(type => ({
          type,
          count: objets.filter((o: { type: string }) => o.type === type).length
        }))

        setStats({ organisations: orgs.length, perimetres: perimetres.length, objets: objectsByType })
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [])

  const totalObjets = stats?.objets.reduce((sum, o) => sum + o.count, 0) ?? 0

  return (
    <div className="p-6 lg:p-10 max-w-5xl">
      <div className="mb-10">
        <h1 className="text-2xl font-semibold tracking-tight">
          Bonjour, {session?.user?.name?.split(" ")[0] || "Coach"}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {loading ? (
        <div role="status" aria-label="Chargement des statistiques">
          <span className="sr-only">Chargement…</span>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Contexte en 2 lignes, pas de hero metrics */}
          <div className="flex gap-8 mb-10 text-sm text-muted-foreground border-b pb-6">
            <Link href="/organisations" className="flex items-center gap-1.5 hover:text-foreground transition-colors group">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span><strong className="text-foreground">{stats?.organisations ?? 0}</strong> organisation{(stats?.organisations ?? 0) > 1 ? "s" : ""}</span>
              <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
            </Link>
            <Link href="/perimetres" className="flex items-center gap-1.5 hover:text-foreground transition-colors group">
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              <span><strong className="text-foreground">{stats?.perimetres ?? 0}</strong> périmètre{(stats?.perimetres ?? 0) > 1 ? "s" : ""}</span>
              <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
            </Link>
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span><strong className="text-foreground">{totalObjets}</strong> objet{totalObjets > 1 ? "s" : ""} capturés</span>
            </span>
          </div>

          {/* Objets par type — liste horizontale avec proportion visuelle */}
          <div>
            <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-4">
              Objets d&apos;apprentissage
            </h2>
            <div className="space-y-2">
              {stats?.objets.map(({ type, count }) => {
                const config = typeConfig[type as keyof typeof typeConfig]
                if (!config) return null
                const Icon = config.icon
                const pct = totalObjets > 0 ? Math.round((count / totalObjets) * 100) : 0
                return (
                  <Link
                    key={type}
                    href={config.href}
                    className="flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-accent transition-colors group"
                    aria-label={`${config.label} : ${count} objet${count > 1 ? "s" : ""}`}
                  >
                    <span
                      className="flex items-center justify-center w-7 h-7 rounded-md shrink-0"
                      style={{
                        backgroundColor: `hsl(${config.bgVar})`,
                        color: `hsl(${config.textVar})`,
                      }}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-sm text-muted-foreground w-36 shrink-0">{config.label}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: `hsl(${config.textVar})`,
                          opacity: 0.6,
                        }}
                        role="presentation"
                      />
                    </div>
                    <span className="text-sm font-medium tabular-nums w-8 text-right shrink-0">{count}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" aria-hidden="true" />
                  </Link>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
