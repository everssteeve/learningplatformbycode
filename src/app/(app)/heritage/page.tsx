"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { TrendingUp, BookOpen, AlertCircle, Lightbulb, FlaskConical, GitBranch, History, Download } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

const typeConfig = {
  TENSION: { label: "Tension", icon: AlertCircle, badge: "tension" as const },
  HYPOTHESE: { label: "Hypothèse", icon: Lightbulb, badge: "hypothese" as const },
  DECISION: { label: "Décision", icon: TrendingUp, badge: "decision" as const },
  EXPERIMENTATION: { label: "Expérimentation", icon: FlaskConical, badge: "experimentation" as const },
  APPRENTISSAGE: { label: "Apprentissage", icon: BookOpen, badge: "apprentissage" as const },
}

export default function HeritagePage() {
  const searchParams = useSearchParams()
  const perimetreIdParam = searchParams.get("perimetreId") || ""

  const [perimetres, setPerimetres] = useState<any[]>([])
  const [selectedPerimetre, setSelectedPerimetre] = useState(perimetreIdParam)
  const [perimetre, setPerimetre] = useState<any>(null)
  const [objets, setObjets] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch("/api/perimetres").then(r => r.json()).then(setPerimetres)
  }, [])

  useEffect(() => {
    if (selectedPerimetre) loadHeritage()
  }, [selectedPerimetre])

  async function loadHeritage() {
    setLoading(true)
    const [perRes, objRes] = await Promise.all([
      fetch(`/api/perimetres/${selectedPerimetre}`),
      fetch(`/api/objets?perimetreId=${selectedPerimetre}`)
    ])
    setPerimetre(await perRes.json())
    setObjets(await objRes.json())
    setLoading(false)
  }

  const decisions = objets.filter(o => o.type === "DECISION").sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  const apprentissages = objets.filter(o => o.type === "APPRENTISSAGE").sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  const autresObjets = objets.filter(o => !["DECISION", "APPRENTISSAGE"].includes(o.type))

  return (
    <div className="p-6 lg:p-10">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vue Héritage & Passation</h1>
          <p className="text-muted-foreground mt-1">
            Contexte transmissible — ce qu'un nouveau coach doit savoir
          </p>
        </div>
        {selectedPerimetre && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/onboarding?perimetreId=${selectedPerimetre}`}>
              <GitBranch className="h-4 w-4 mr-2" />
              Générer un onboarding
            </Link>
          </Button>
        )}
      </div>

      {/* Sélection périmètre */}
      <div className="mb-6 max-w-sm">
        <Label className="text-sm mb-1 block">Périmètre</Label>
        <Select value={selectedPerimetre} onValueChange={setSelectedPerimetre}>
          <SelectTrigger>
            <SelectValue placeholder="Choisir un périmètre..." />
          </SelectTrigger>
          <SelectContent>
            {perimetres.map(p => <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {!selectedPerimetre ? (
        <div className="text-center py-20 text-muted-foreground">
          Sélectionnez un périmètre pour consulter son héritage.
        </div>
      ) : loading ? (
        <div className="space-y-4">{[...Array(4)].map((_, i) => <Card key={i} className="animate-pulse h-32" />)}</div>
      ) : (
        <div className="space-y-8">
          {/* Contexte de départ */}
          {perimetre && (perimetre.contextInitial || perimetre.enjeux || perimetre.intentions) && (
            <section>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <History className="h-5 w-5 text-muted-foreground" />
                Point de départ
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {perimetre.contextInitial && (
                  <Card className="bg-slate-50">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Contexte initial</CardTitle></CardHeader>
                    <CardContent><p className="text-sm whitespace-pre-wrap">{perimetre.contextInitial}</p></CardContent>
                  </Card>
                )}
                {perimetre.enjeux && (
                  <Card className="bg-slate-50">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Enjeux</CardTitle></CardHeader>
                    <CardContent><p className="text-sm whitespace-pre-wrap">{perimetre.enjeux}</p></CardContent>
                  </Card>
                )}
                {perimetre.intentions && (
                  <Card className="bg-blue-50">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Intentions initiales</CardTitle></CardHeader>
                    <CardContent><p className="text-sm whitespace-pre-wrap">{perimetre.intentions}</p></CardContent>
                  </Card>
                )}
                {perimetre.contraintes && (
                  <Card className="bg-amber-50">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Contraintes</CardTitle></CardHeader>
                    <CardContent><p className="text-sm whitespace-pre-wrap">{perimetre.contraintes}</p></CardContent>
                  </Card>
                )}
              </div>
            </section>
          )}

          <Separator />

          {/* Décisions structurantes avec raison d'être */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              Décisions structurantes ({decisions.length})
            </h2>
            {decisions.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune décision documentée.</p>
            ) : (
              <div className="space-y-4">
                {decisions.map((d, i) => (
                  <Link key={d.id} href={`/objets/${d.id}`}>
                    <Card className="hover:shadow-md transition-shadow bg-purple-50 border-purple-100">
                      <CardContent className="p-5">
                        <div className="flex items-start gap-4">
                          <div className="w-7 h-7 rounded-full bg-purple-200 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-xs font-bold text-purple-700">{i + 1}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-purple-900">{d.titre}</h3>
                              <span className="text-xs text-purple-600">
                                {format(new Date(d.createdAt), "d MMM yyyy", { locale: fr })}
                              </span>
                            </div>
                            <p className="text-sm text-purple-800 mb-2">{d.contenu}</p>
                            {d.intention && (
                              <div className="bg-white rounded p-2 border border-purple-200">
                                <p className="text-xs font-semibold text-purple-700 mb-0.5">Intention</p>
                                <p className="text-xs text-purple-700 italic">{d.intention}</p>
                              </div>
                            )}
                            {d.conditionsValidite && (
                              <p className="text-xs text-purple-600 mt-2 italic">
                                Valide tant que : {d.conditionsValidite}
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <Separator />

          {/* Apprentissages clés */}
          <section>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-green-600" />
              Apprentissages clés ({apprentissages.length})
            </h2>
            {apprentissages.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun apprentissage documenté.</p>
            ) : (
              <div className="space-y-3">
                {apprentissages.map(a => (
                  <Link key={a.id} href={`/objets/${a.id}`}>
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium">{a.titre}</h3>
                              {a.maturite && (
                                <Badge variant={a.maturite.toLowerCase() as any} className="text-xs">
                                  {a.maturite === "EMERGENT" ? "Émergent" : a.maturite === "STABILISE" ? "Stabilisé" : "Remis en question"}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{a.contenu}</p>
                            {a._count?.reformulations > 0 && (
                              <p className="text-xs text-muted-foreground mt-1">
                                <History className="h-3 w-3 inline mr-1" />
                                {a._count.reformulations} reformulation{a._count.reformulations !== 1 ? "s" : ""}
                              </p>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground shrink-0">
                            {format(new Date(a.createdAt), "d MMM yyyy", { locale: fr })}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Sous-périmètres enfants */}
          {perimetre?.enfants?.length > 0 && (
            <>
              <Separator />
              <section>
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <GitBranch className="h-5 w-5 text-muted-foreground" />
                  Périmètres connexes ({perimetre.enfants.length})
                </h2>
                <div className="grid gap-2 md:grid-cols-2">
                  {perimetre.enfants.map((e: any) => (
                    <Button key={e.id} variant="outline" asChild className="justify-start">
                      <Link href={`/heritage?perimetreId=${e.id}`}>
                        <GitBranch className="h-4 w-4 mr-2" />{e.nom}
                        <Badge variant="secondary" className="ml-auto">{e.statut}</Badge>
                      </Link>
                    </Button>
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
