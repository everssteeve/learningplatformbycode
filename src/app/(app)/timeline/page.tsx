"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { AlertCircle, Lightbulb, TrendingUp, FlaskConical, BookOpen, Calendar, ArrowRightLeft, FileDown } from "lucide-react"
import Link from "next/link"
import { format, parseISO } from "date-fns"
import { fr } from "date-fns/locale"

const typeConfig = {
  TENSION: { label: "Tension", icon: AlertCircle, color: "text-red-600", bg: "bg-red-100", badge: "tension" as const },
  HYPOTHESE: { label: "Hypothèse", icon: Lightbulb, color: "text-blue-600", bg: "bg-blue-100", badge: "hypothese" as const },
  DECISION: { label: "Décision", icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-100", badge: "decision" as const },
  EXPERIMENTATION: { label: "Expérimentation", icon: FlaskConical, color: "text-amber-600", bg: "bg-amber-100", badge: "experimentation" as const },
  APPRENTISSAGE: { label: "Apprentissage", icon: BookOpen, color: "text-green-600", bg: "bg-green-100", badge: "apprentissage" as const },
}

const maturiteLabels: Record<string, string> = {
  EMERGENT: "Émergent", STABILISE: "Stabilisé", REMIS_EN_QUESTION: "Remis en question"
}

export default function TimelinePage() {
  const searchParams = useSearchParams()
  const perimetreIdParam = searchParams.get("perimetreId") || ""

  const [perimetres, setPerimetres] = useState<any[]>([])
  const [selectedPerimetre, setSelectedPerimetre] = useState(perimetreIdParam)
  const [timelineData, setTimelineData] = useState<{ objets: any[]; syntheses: any[] }>({ objets: [], syntheses: [] })
  const [loading, setLoading] = useState(false)
  const [dateDebut, setDateDebut] = useState("")
  const [dateFin, setDateFin] = useState("")
  const [filtreType, setFiltreType] = useState("TOUS")
  const [viewMode, setViewMode] = useState<"chronologique" | "avant-apres">("chronologique")

  useEffect(() => {
    fetch("/api/perimetres").then(r => r.json()).then(setPerimetres)
  }, [])

  useEffect(() => {
    if (selectedPerimetre) loadTimeline()
  }, [selectedPerimetre, dateDebut, dateFin])

  async function loadTimeline() {
    setLoading(true)
    let url = `/api/timeline?perimetreId=${selectedPerimetre}`
    if (dateDebut) url += `&dateDebut=${dateDebut}`
    if (dateFin) url += `&dateFin=${dateFin}`
    const res = await fetch(url)
    const data = await res.json()
    setTimelineData(data)
    setLoading(false)
  }

  const filteredObjets = timelineData.objets.filter(
    o => filtreType === "TOUS" || o.type === filtreType
  )

  // Grouper par mois pour la vue chronologique
  const grouped = filteredObjets.reduce((acc: Record<string, any[]>, obj) => {
    const month = format(new Date(obj.createdAt), "MMMM yyyy", { locale: fr })
    if (!acc[month]) acc[month] = []
    acc[month].push(obj)
    return acc
  }, {})

  // Vue Avant/Après — milieu de la timeline
  const midIndex = Math.floor(filteredObjets.length / 2)
  const avantObjets = filteredObjets.slice(0, midIndex)
  const apresObjets = filteredObjets.slice(midIndex)

  const perimetre = perimetres.find(p => p.id === selectedPerimetre)

  return (
    <div className="p-6 lg:p-10">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Timeline narrative</h1>
          <p className="text-muted-foreground mt-1">Lecture chronologique du parcours de transformation</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === "chronologique" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("chronologique")}
          >
            <Calendar className="h-4 w-4 mr-2" />Chronologique
          </Button>
          <Button
            variant={viewMode === "avant-apres" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("avant-apres")}
          >
            <ArrowRightLeft className="h-4 w-4 mr-2" />Avant / Après
          </Button>
          {selectedPerimetre && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/perimetres/${selectedPerimetre}/export`}>
                <FileDown className="h-4 w-4 mr-2" />Export PDF
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Filtres */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-1 min-w-48">
              <Label className="text-xs">Périmètre</Label>
              <Select value={selectedPerimetre} onValueChange={setSelectedPerimetre}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un périmètre..." />
                </SelectTrigger>
                <SelectContent>
                  {perimetres.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Depuis</Label>
              <Input type="date" value={dateDebut} onChange={e => setDateDebut(e.target.value)} className="w-40" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Jusqu'au</Label>
              <Input type="date" value={dateFin} onChange={e => setDateFin(e.target.value)} className="w-40" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Type</Label>
              <Select value={filtreType} onValueChange={setFiltreType}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TOUS">Tous les types</SelectItem>
                  {Object.entries(typeConfig).map(([type, cfg]) => (
                    <SelectItem key={type} value={type}>{cfg.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {!selectedPerimetre ? (
        <div className="text-center py-20 text-muted-foreground">
          Sélectionnez un périmètre pour visualiser sa timeline narrative.
        </div>
      ) : loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => <Card key={i} className="animate-pulse h-20" />)}
        </div>
      ) : filteredObjets.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          Aucun objet dans cette période. Créez des objets d'apprentissage dans ce périmètre.
        </div>
      ) : viewMode === "chronologique" ? (
        <div className="space-y-8">
          {/* Synthèses de la période */}
          {timelineData.syntheses.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Synthèses de période</h3>
              <div className="space-y-2">
                {timelineData.syntheses.map(s => (
                  <Card key={s.id} className="bg-indigo-50 border-indigo-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-indigo-900">{s.titre}</span>
                        <span className="text-xs text-indigo-700">
                          {format(new Date(s.dateDebut), "d MMM", { locale: fr })} → {format(new Date(s.dateFin), "d MMM yyyy", { locale: fr })}
                        </span>
                      </div>
                      <p className="text-sm text-indigo-800 line-clamp-3">{s.contenu}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Separator className="mt-6" />
            </div>
          )}

          {/* Timeline chronologique */}
          {Object.entries(grouped).map(([month, items]) => (
            <div key={month}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-2 h-2 rounded-full bg-primary"></div>
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{month}</h2>
                <div className="flex-1 h-px bg-border"></div>
                <span className="text-xs text-muted-foreground">{items.length} objet{items.length !== 1 ? "s" : ""}</span>
              </div>
              <div className="ml-5 border-l-2 border-border pl-6 space-y-4">
                {items.map((obj: any) => {
                  const cfg = typeConfig[obj.type as keyof typeof typeConfig]
                  const Icon = cfg?.icon || BookOpen
                  return (
                    <Link key={obj.id} href={`/objets/${obj.id}`}>
                      <div className="relative hover:bg-accent rounded-lg p-3 -ml-2 transition-colors group">
                        <div className="absolute -left-[25px] top-4 w-4 h-4 rounded-full border-2 border-background flex items-center justify-center" style={{ background: "white" }}>
                          <div className={`w-2 h-2 rounded-full ${
                            obj.type === "TENSION" ? "bg-red-500" :
                            obj.type === "HYPOTHESE" ? "bg-blue-500" :
                            obj.type === "DECISION" ? "bg-purple-500" :
                            obj.type === "EXPERIMENTATION" ? "bg-amber-500" : "bg-green-500"
                          }`} />
                        </div>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant={cfg?.badge}>{cfg?.label}</Badge>
                              {obj.maturite && <Badge variant={obj.maturite.toLowerCase() as any} className="text-xs">{maturiteLabels[obj.maturite]}</Badge>}
                            </div>
                            <h3 className="font-medium group-hover:text-primary transition-colors">{obj.titre}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{obj.contenu}</p>
                            {obj.intention && (
                              <p className="text-xs text-purple-700 mt-1 italic">→ Intention : {obj.intention}</p>
                            )}
                            {(obj.liensSource?.length > 0 || obj.liensCible?.length > 0) && (
                              <p className="text-xs text-muted-foreground mt-1">
                                🔗 {(obj.liensSource?.length ?? 0) + (obj.liensCible?.length ?? 0)} lien{(obj.liensSource?.length ?? 0) + (obj.liensCible?.length ?? 0) !== 1 ? "s" : ""}
                              </p>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground shrink-0">
                            {format(new Date(obj.createdAt), "d MMM", { locale: fr })}
                          </span>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Vue Avant / Après qualitative
        <div>
          <p className="text-sm text-muted-foreground mb-6">
            Vue qualitative de la transformation — première moitié du parcours vs. seconde moitié.
            <br />
            <span className="italic">Cette vue ne mesure pas, elle raconte.</span>
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-slate-400"></div>
                <h2 className="font-semibold text-lg">Avant</h2>
                <span className="text-sm text-muted-foreground">— {avantObjets.length} objets</span>
              </div>
              {perimetre?.contextInitial && (
                <Card className="mb-3 bg-slate-50">
                  <CardContent className="p-3 text-sm italic text-slate-700">
                    "{perimetre.contextInitial}"
                  </CardContent>
                </Card>
              )}
              <div className="space-y-3">
                {avantObjets.map((obj: any) => {
                  const cfg = typeConfig[obj.type as keyof typeof typeConfig]
                  return (
                    <Link key={obj.id} href={`/objets/${obj.id}`}>
                      <Card className="hover:shadow-sm transition-shadow opacity-90">
                        <CardContent className="p-3">
                          <div className="flex items-start gap-2">
                            <Badge variant={cfg?.badge} className="shrink-0">{cfg?.label}</Badge>
                            <div>
                              <p className="font-medium text-sm">{obj.titre}</p>
                              <p className="text-xs text-muted-foreground line-clamp-2">{obj.contenu}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  )
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-primary"></div>
                <h2 className="font-semibold text-lg">Après</h2>
                <span className="text-sm text-muted-foreground">— {apresObjets.length} objets</span>
              </div>
              <div className="space-y-3">
                {apresObjets.map((obj: any) => {
                  const cfg = typeConfig[obj.type as keyof typeof typeConfig]
                  return (
                    <Link key={obj.id} href={`/objets/${obj.id}`}>
                      <Card className="hover:shadow-sm transition-shadow">
                        <CardContent className="p-3">
                          <div className="flex items-start gap-2">
                            <Badge variant={cfg?.badge} className="shrink-0">{cfg?.label}</Badge>
                            <div>
                              <p className="font-medium text-sm">{obj.titre}</p>
                              <p className="text-xs text-muted-foreground line-clamp-2">{obj.contenu}</p>
                              {obj.maturite && (
                                <Badge variant={obj.maturite.toLowerCase() as any} className="text-xs mt-1">
                                  {maturiteLabels[obj.maturite]}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
