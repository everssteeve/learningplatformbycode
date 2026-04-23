"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Map, ChevronRight, Building2, BookOpen, GitBranch, FileText, Users, LayoutGrid, Brain, Calendar } from "lucide-react"
import Link from "next/link"

type Etape = {
  label: string
  href: string
  icon: React.ElementType
  description: string
}

type Parcours = {
  role: "COACH" | "LECTEUR" | "SPONSOR"
  label: string
  couleur: string
  accroche: string
  etapes: Etape[]
}

const parcours: Parcours[] = [
  {
    role: "COACH",
    label: "Coach de transformation",
    couleur: "border-purple-300 bg-purple-50",
    accroche: "Vous accompagnez un périmètre de transformation. Ce parcours vous guide pour documenter, réfléchir et transmettre.",
    etapes: [
      {
        label: "Vos périmètres",
        href: "/perimetres",
        icon: Building2,
        description: "Retrouvez les espaces de transformation dont vous êtes coach. Vérifiez que la charte est acceptée.",
      },
      {
        label: "Créer un objet d'apprentissage",
        href: "/objets/nouveau",
        icon: BookOpen,
        description: "Documentez une tension, une hypothèse, une décision ou un apprentissage. Les questions-guides vous accompagnent.",
      },
      {
        label: "Timeline narrative",
        href: "/timeline",
        icon: Calendar,
        description: "Lisez la trajectoire chronologique. Basculez en mode Avant/Après pour voir l'évolution.",
      },
      {
        label: "Synthèses de période",
        href: "/syntheses",
        icon: FileText,
        description: "Rédigez une synthèse narrative pour clore une période. Donnez-lui des thèmes.",
      },
      {
        label: "Héritage & Passation",
        href: "/heritage",
        icon: GitBranch,
        description: "Préparez la passation : contexte, décisions structurantes, apprentissages clés.",
      },
      {
        label: "Générer un onboarding",
        href: "/onboarding",
        icon: Users,
        description: "Créez un document d'accueil narratif auto-généré pour un futur coach ou sponsor.",
      },
      {
        label: "Archivage narratif",
        href: "/archivage",
        icon: GitBranch,
        description: "Quand la trajectoire se clôt, archivez-la avec son récit complet et ses apprentissages.",
      },
    ],
  },
  {
    role: "LECTEUR",
    label: "Lecteur / Observateur",
    couleur: "border-blue-300 bg-blue-50",
    accroche: "Vous suivez une transformation sans en être le pilote. Ce parcours vous donne les clés de lecture essentielles.",
    etapes: [
      {
        label: "Vue macro",
        href: "/dashboard/macro",
        icon: LayoutGrid,
        description: "Vue d'ensemble de l'organisation : distribution des objets par type, apprentissages par maturité.",
      },
      {
        label: "Périmètres accessibles",
        href: "/perimetres",
        icon: Building2,
        description: "Explorez les périmètres où vous êtes membre. Lisez le contexte, les enjeux, les intentions.",
      },
      {
        label: "Timeline narrative",
        href: "/timeline",
        icon: Calendar,
        description: "Suivez la trajectoire chronologique d'un périmètre. Filtrez par type d'objet ou par période.",
      },
      {
        label: "Lectures croisées",
        href: "/lectures-croisees",
        icon: BookOpen,
        description: "Comparez les apprentissages stabilisés de plusieurs périmètres côte-à-côte.",
      },
      {
        label: "Synthèses de période",
        href: "/syntheses",
        icon: FileText,
        description: "Lisez les synthèses narratives pour une vision condensée de chaque période.",
      },
      {
        label: "Bibliothèque de cas",
        href: "/bibliotheque",
        icon: Brain,
        description: "Explorez des cas anonymisés d'autres transformations pour nourrir votre lecture.",
      },
    ],
  },
  {
    role: "SPONSOR",
    label: "Sponsor / Dirigeant",
    couleur: "border-green-300 bg-green-50",
    accroche: "Vous portez la décision stratégique. Ce parcours vous donne une lecture rapide et structurée de l'essentiel.",
    etapes: [
      {
        label: "Tableau de bord",
        href: "/dashboard",
        icon: LayoutGrid,
        description: "Vue synthétique : compteurs, distribution par type, état général de la plateforme.",
      },
      {
        label: "Vue macro organisation",
        href: "/dashboard/macro",
        icon: LayoutGrid,
        description: "Vue transversale par organisation : tensions, décisions, apprentissages — sans comparaison.",
      },
      {
        label: "Héritage & Passation",
        href: "/heritage",
        icon: GitBranch,
        description: "Retrouvez l'essentiel : contexte initial, décisions structurantes (avec leur intention), apprentissages clés.",
      },
      {
        label: "Onboarding narratif",
        href: "/onboarding",
        icon: Users,
        description: "Lisez le document narratif de bienvenue généré pour le rôle SPONSOR — synthèse ciblée.",
      },
      {
        label: "Méta-apprentissages",
        href: "/meta-patterns",
        icon: Brain,
        description: "Identifiez les patterns récurrents et angles morts qui traversent les périmètres.",
      },
      {
        label: "Archivage narratif",
        href: "/archivage",
        icon: GitBranch,
        description: "Consultez les trajectoires clôturées pour comprendre les cycles de transformation passés.",
      },
    ],
  },
]

const roleBadgeColor: Record<string, string> = {
  COACH: "bg-purple-100 text-purple-800",
  LECTEUR: "bg-blue-100 text-blue-800",
  SPONSOR: "bg-green-100 text-green-800",
}

export default function ParcoursPage() {
  const [selected, setSelected] = useState<"COACH" | "LECTEUR" | "SPONSOR">("COACH")
  const current = parcours.find(p => p.role === selected)!

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Parcours de lecture</h1>
        <p className="text-muted-foreground mt-1">Guide de navigation selon votre rôle dans la transformation</p>
      </div>

      {/* Sélection du rôle */}
      <div className="flex gap-3 mb-8">
        {parcours.map(p => (
          <Button
            key={p.role}
            variant={selected === p.role ? "default" : "outline"}
            onClick={() => setSelected(p.role)}
            className="gap-2"
          >
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${roleBadgeColor[p.role]}`}>
              {p.role}
            </span>
            {p.label}
          </Button>
        ))}
      </div>

      {/* Parcours sélectionné */}
      <Card className={`mb-8 border-2 ${current.couleur}`}>
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <Map className="h-5 w-5" />
            <h2 className="text-lg font-semibold">{current.label}</h2>
          </div>
          <p className="text-muted-foreground">{current.accroche}</p>
        </CardContent>
      </Card>

      {/* Étapes */}
      <div className="relative">
        {/* Ligne verticale */}
        <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-border" />

        <div className="space-y-4">
          {current.etapes.map((etape, i) => {
            const Icon = etape.icon
            return (
              <div key={etape.href} className="flex gap-4">
                {/* Numéro */}
                <div className="relative z-10 flex-shrink-0 w-12 h-12 rounded-full bg-background border-2 border-border flex items-center justify-center">
                  <span className="text-sm font-bold text-muted-foreground">{i + 1}</span>
                </div>

                {/* Carte étape */}
                <Card className="flex-1 hover:shadow-sm transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                          <h3 className="font-semibold text-sm">{etape.label}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{etape.description}</p>
                      </div>
                      <Link
                        href={etape.href}
                        className="shrink-0 flex items-center gap-1 text-sm text-primary hover:underline font-medium"
                      >
                        Accéder <ChevronRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )
          })}
        </div>
      </div>

      <Separator className="my-8" />
      <p className="text-sm text-muted-foreground text-center">
        Ce guide est une aide à la navigation — votre chemin réel sera unique à votre contexte.
      </p>
    </div>
  )
}
