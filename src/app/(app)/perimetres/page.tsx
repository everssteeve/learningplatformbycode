"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { FolderOpen, Search, ChevronRight, Clock } from "lucide-react"
import { EmptyState } from "@/components/ui/empty-state"
import Link from "next/link"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

export default function PerimetresPage() {
  const [perimetres, setPerimetres] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetch("/api/perimetres")
      .then(r => r.json())
      .then(data => { setPerimetres(data); setLoading(false) })
  }, [])

  const filtered = perimetres.filter(p =>
    p.nom.toLowerCase().includes(search.toLowerCase()) ||
    p.organisation?.nom.toLowerCase().includes(search.toLowerCase())
  )

  const statutColor = { ACTIF: "default", ARCHIVE: "secondary", CLOS: "destructive" } as const

  return (
    <div className="p-6 lg:p-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Périmètres</h1>
          <p className="text-muted-foreground mt-1">Tous vos espaces de transformation actifs</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <Card key={i} className="animate-pulse h-20" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-5 w-5" aria-hidden="true" />}
          title="Aucun périmètre ici"
          description="Un périmètre délimite le champ d'une transformation. Il regroupe les membres, les objets d'apprentissage et l'historique. Ouvrez une organisation pour en créer un."
          action={
            <Button size="sm" variant="outline" asChild>
              <Link href="/organisations">Voir les organisations</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(p => (
            <Link key={p.id} href={`/perimetres/${p.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <FolderOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{p.nom}</span>
                        <Badge variant={statutColor[p.statut as keyof typeof statutColor] || "secondary"} className="text-xs">
                          {p.statut}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {p.organisation?.nom} · {p._count?.objets ?? 0} objets · {p.membres?.length ?? 0} membre{(p.membres?.length ?? 0) !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{format(new Date(p.createdAt), "d MMM yyyy", { locale: fr })}</span>
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
