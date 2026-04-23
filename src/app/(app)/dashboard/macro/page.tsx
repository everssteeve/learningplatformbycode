"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { BookOpen, TrendingUp, AlertCircle, Lightbulb, FlaskConical, Building2 } from "lucide-react"
import Link from "next/link"

const typeConfig = {
  TENSION: { label: "Tensions", icon: AlertCircle, color: "text-red-600", bg: "bg-red-50" },
  HYPOTHESE: { label: "Hypothèses", icon: Lightbulb, color: "text-blue-600", bg: "bg-blue-50" },
  DECISION: { label: "Décisions", icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
  EXPERIMENTATION: { label: "Expérimentations", icon: FlaskConical, color: "text-amber-600", bg: "bg-amber-50" },
  APPRENTISSAGE: { label: "Apprentissages", icon: BookOpen, color: "text-green-600", bg: "bg-green-50" },
}

export default function MacroPage() {
  const [organisations, setOrganisations] = useState<any[]>([])
  const [allObjets, setAllObjets] = useState<any[]>([])
  const [perimetres, setPerimetres] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filtreOrg, setFiltreOrg] = useState("TOUTES")

  useEffect(() => {
    Promise.all([
      fetch("/api/organisations").then(r => r.json()),
      fetch("/api/objets").then(r => r.json()),
      fetch("/api/perimetres").then(r => r.json())
    ]).then(([orgs, objets, perims]) => {
      setOrganisations(orgs)
      setAllObjets(objets)
      setPerimetres(perims)
      setLoading(false)
    })
  }, [])

  const filteredPerimetres = perimetres.filter(p =>
    filtreOrg === "TOUTES" || p.organisationId === filtreOrg
  )

  const filteredObjets = allObjets.filter(o =>
    filtreOrg === "TOUTES" || filteredPerimetres.some(p => p.id === o.perimetreId)
  )

  // Grouper les apprentissages par thème/sujet (par mots-clés dans le titre)
  const apprentissages = filteredObjets.filter(o => o.type === "APPRENTISSAGE")
  const decisions = filteredObjets.filter(o => o.type === "DECISION")
  const tensions = filteredObjets.filter(o => o.type === "TENSION")

  // Distribution par maturité
  const parMaturite = {
    EMERGENT: apprentissages.filter(a => a.maturite === "EMERGENT"),
    STABILISE: apprentissages.filter(a => a.maturite === "STABILISE"),
    REMIS_EN_QUESTION: apprentissages.filter(a => a.maturite === "REMIS_EN_QUESTION"),
  }

  // Distribution par type pour chaque périmètre
  const parPerimetre = filteredPerimetres.map(p => ({
    ...p,
    objets: filteredObjets.filter(o => o.perimetreId === p.id)
  }))

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Vue macro organisation</h1>
        <p className="text-muted-foreground mt-1">
          Vue d'ensemble par thèmes et enjeux — sans comparaison ni notation
        </p>
      </div>

      {/* Filtre organisation */}
      <div className="flex gap-4 items-end mb-8">
        <div className="space-y-1">
          <Label className="text-sm">Organisation</Label>
          <Select value={filtreOrg} onValueChange={setFiltreOrg}>
            <SelectTrigger className="w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TOUTES">Toutes les organisations</SelectItem>
              {organisations.map(o => <SelectItem key={o.id} value={o.id}>{o.nom}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">{[...Array(4)].map((_, i) => <Card key={i} className="animate-pulse h-48" />)}</div>
      ) : (
        <div className="space-y-8">
          {/* Distribution globale */}
          <section>
            <h2 className="text-lg font-semibold mb-4">Distribution globale</h2>
            <div className="grid gap-4 md:grid-cols-5">
              {Object.entries(typeConfig).map(([type, cfg]) => {
                const count = filteredObjets.filter(o => o.type === type).length
                const Icon = cfg.icon
                return (
                  <Card key={type} className={`${cfg.bg} border-0`}>
                    <CardContent className="p-4 text-center">
                      <Icon className={`h-8 w-8 mx-auto mb-2 ${cfg.color}`} />
                      <div className={`text-3xl font-bold ${cfg.color}`}>{count}</div>
                      <div className="text-sm text-muted-foreground mt-1">{cfg.label}</div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>

          <Separator />

          {/* Apprentissages par maturité */}
          <section>
            <h2 className="text-lg font-semibold mb-4">Apprentissages par niveau de maturité</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { key: "EMERGENT", label: "Émergents", desc: "En cours de formation", color: "border-yellow-300 bg-yellow-50" },
                { key: "STABILISE", label: "Stabilisés", desc: "Confirmés par l'expérience", color: "border-green-300 bg-green-50" },
                { key: "REMIS_EN_QUESTION", label: "Remis en question", desc: "Sous révision", color: "border-orange-300 bg-orange-50" }
              ].map(({ key, label, desc, color }) => (
                <Card key={key} className={`border-2 ${color}`}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{label}</CardTitle>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold mb-3">
                      {parMaturite[key as keyof typeof parMaturite].length}
                    </div>
                    <div className="space-y-1">
                      {parMaturite[key as keyof typeof parMaturite].slice(0, 3).map(a => (
                        <Link key={a.id} href={`/objets/${a.id}`}>
                          <p className="text-xs text-muted-foreground hover:text-foreground truncate cursor-pointer">
                            → {a.titre}
                          </p>
                        </Link>
                      ))}
                      {parMaturite[key as keyof typeof parMaturite].length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{parMaturite[key as keyof typeof parMaturite].length - 3} autres
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <Separator />

          {/* Par périmètre */}
          <section>
            <h2 className="text-lg font-semibold mb-4">Par périmètre de transformation</h2>
            {parPerimetre.length === 0 ? (
              <p className="text-muted-foreground text-sm">Aucun périmètre.</p>
            ) : (
              <div className="space-y-4">
                {parPerimetre.map(p => {
                  const objCount = p.objets.length
                  return (
                    <Card key={p.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Link href={`/perimetres/${p.id}`} className="font-semibold hover:underline">{p.nom}</Link>
                              <Badge variant={p.statut === "ACTIF" ? "default" : "secondary"} className="text-xs">{p.statut}</Badge>
                            </div>
                            {objCount === 0 ? (
                              <p className="text-sm text-muted-foreground">Aucun objet documenté</p>
                            ) : (
                              <div className="flex gap-3 flex-wrap">
                                {Object.entries(typeConfig).map(([type, cfg]) => {
                                  const count = p.objets.filter((o: any) => o.type === type).length
                                  if (count === 0) return null
                                  return (
                                    <span key={type} className={`text-xs px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color} font-medium`}>
                                      {count} {cfg.label.toLowerCase()}
                                    </span>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold">{objCount}</p>
                            <p className="text-xs text-muted-foreground">objets</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </section>

          {/* Tensions actives */}
          {tensions.length > 0 && (
            <>
              <Separator />
              <section>
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  Tensions actives ({tensions.length})
                </h2>
                <div className="grid gap-2 md:grid-cols-2">
                  {tensions.map(t => (
                    <Link key={t.id} href={`/objets/${t.id}`}>
                      <Card className="hover:shadow-sm transition-shadow bg-red-50 border-red-100">
                        <CardContent className="p-3">
                          <p className="font-medium text-sm text-red-900">{t.titre}</p>
                          <p className="text-xs text-red-700 mt-0.5 line-clamp-1">{t.contenu}</p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  )
}
