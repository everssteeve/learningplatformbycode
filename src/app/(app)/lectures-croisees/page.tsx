"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { BookOpen, X, Plus, Lightbulb } from "lucide-react"
import Link from "next/link"

const maturiteConfig: Record<string, { label: string; color: string }> = {
  EMERGENT: { label: "Émergent", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  STABILISE: { label: "Stabilisé", color: "bg-green-100 text-green-800 border-green-200" },
  REMIS_EN_QUESTION: { label: "Remis en question", color: "bg-orange-100 text-orange-800 border-orange-200" },
}

function extractKeywords(titre: string): string[] {
  return titre
    .toLowerCase()
    .split(/\s+/)
    .filter(w => w.length > 4)
}

function findCommonThemes(columns: { perimetre: any; apprentissages: any[] }[]): string[] {
  if (columns.length < 2) return []
  const allWords = columns.map(col =>
    new Set(col.apprentissages.flatMap(a => extractKeywords(a.titre ?? "")))
  )
  const [first, ...rest] = allWords
  const common: string[] = []
  first.forEach(word => {
    if (rest.every(set => set.has(word))) common.push(word)
  })
  return common.slice(0, 8)
}

export default function LecturesCroiséesPage() {
  const [perimetres, setPerimetres] = useState<any[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [columns, setColumns] = useState<{ perimetre: any; apprentissages: any[] }[]>([])
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState("")

  useEffect(() => {
    fetch("/api/perimetres").then(r => r.json()).then(setPerimetres)
  }, [])

  async function addPerimetre(id: string) {
    if (!id || selected.includes(id)) return
    setLoading(true)
    setSelected(prev => [...prev, id])
    const [perimetre, objetsRes] = await Promise.all([
      fetch(`/api/perimetres/${id}`).then(r => r.json()),
      fetch(`/api/objets?perimetreId=${id}&type=APPRENTISSAGE`).then(r => r.json()),
    ])
    const apprentissages = Array.isArray(objetsRes) ? objetsRes.filter((o: any) => o.maturite === "STABILISE") : []
    setColumns(prev => [...prev, { perimetre, apprentissages }])
    setAdding("")
    setLoading(false)
  }

  function removePerimetre(id: string) {
    setSelected(prev => prev.filter(s => s !== id))
    setColumns(prev => prev.filter(c => c.perimetre.id !== id))
  }

  const commonThemes = findCommonThemes(columns)
  const availablePerimetres = perimetres.filter(p => !selected.includes(p.id))

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Lectures croisées</h1>
        <p className="text-muted-foreground mt-1">
          Lecture côte-à-côte des apprentissages stabilisés de plusieurs périmètres — sans comparaison ni classement
        </p>
      </div>

      {/* Sélection des périmètres */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="space-y-1">
              <Label className="text-sm">Ajouter un périmètre</Label>
              <div className="flex gap-2">
                <Select value={adding} onValueChange={setAdding} disabled={loading || availablePerimetres.length === 0}>
                  <SelectTrigger className="w-64">
                    <SelectValue placeholder={availablePerimetres.length === 0 ? "Tous ajoutés" : "Choisir un périmètre"} />
                  </SelectTrigger>
                  <SelectContent>
                    {availablePerimetres.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={() => addPerimetre(adding)} disabled={!adding || loading} size="sm">
                  <Plus className="h-4 w-4 mr-1" />Ajouter
                </Button>
              </div>
            </div>
            {selected.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {columns.map(col => (
                  <Badge key={col.perimetre.id} variant="secondary" className="gap-1 pr-1">
                    {col.perimetre.nom}
                    <button
                      onClick={() => removePerimetre(col.perimetre.id)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Patterns communs */}
      {commonThemes.length > 0 && (
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="h-4 w-4 text-blue-600" />
              <p className="text-sm font-semibold text-blue-800">Mots-clés partagés entre les périmètres</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {commonThemes.map(theme => (
                <span key={theme} className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-medium border border-blue-200">
                  {theme}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Colonnes de lecture */}
      {columns.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">Sélectionnez au moins 2 périmètres</p>
          <p className="text-sm mt-1">Les apprentissages stabilisés s'afficheront en colonnes pour une lecture narrative.</p>
        </div>
      ) : (
        <div
          className="grid gap-6"
          style={{ gridTemplateColumns: `repeat(${Math.min(columns.length, 3)}, minmax(0, 1fr))` }}
        >
          {columns.map(({ perimetre, apprentissages }) => (
            <div key={perimetre.id} className="space-y-4">
              {/* En-tête colonne */}
              <div className="sticky top-0 bg-background pb-2 pt-1 z-10">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold truncate">{perimetre.nom}</h2>
                  <Badge variant="outline" className="shrink-0 text-xs">{apprentissages.length}</Badge>
                </div>
                {perimetre.organisation && (
                  <p className="text-xs text-muted-foreground">{perimetre.organisation.nom}</p>
                )}
                <Separator className="mt-2" />
              </div>

              {/* Apprentissages */}
              {apprentissages.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">Aucun apprentissage stabilisé dans ce périmètre.</p>
              ) : (
                apprentissages.map(a => {
                  const cfg = maturiteConfig[a.maturite]
                  const keywords = extractKeywords(a.titre ?? "")
                  const isCommon = commonThemes.some(t => keywords.includes(t))
                  return (
                    <Card
                      key={a.id}
                      className={`transition-shadow hover:shadow-sm ${isCommon ? "ring-1 ring-blue-300" : ""}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <Link href={`/objets/${a.id}`} className="font-medium text-sm hover:underline leading-snug">
                            {a.titre}
                          </Link>
                          {cfg && (
                            <span className={`text-xs px-2 py-0.5 rounded-full border shrink-0 ${cfg.color}`}>
                              {cfg.label}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4 whitespace-pre-wrap">
                          {a.contenu}
                        </p>
                        {isCommon && (
                          <p className="text-xs text-blue-600 mt-2 font-medium">· Thème partagé</p>
                        )}
                      </CardContent>
                    </Card>
                  )
                })
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
