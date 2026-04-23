"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, Library, Search, Building, Tag } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

const tailleLabels: Record<string, string> = {
  TPE: "TPE (<10 pers.)",
  PME: "PME (10-250 pers.)",
  ETI: "ETI (250-5000 pers.)",
  GRAND_GROUPE: "Grand groupe (>5000 pers.)"
}

export default function BibliothequeePage() {
  const [cas, setCas] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [filtreSecteur, setFiltreSecteur] = useState("")
  const [filtreTaille, setFiltreTaille] = useState("")
  const [selectedCas, setSelectedCas] = useState<any>(null)
  const [form, setForm] = useState({
    titre: "", secteur: "", taille: "", contexte: "", enjeux: "",
    trajectoire: "", apprentissagesCles: "", tags: ""
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch("/api/cas-anonymes").then(r => r.json()).then(data => { setCas(data); setLoading(false) })
  }, [])

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch("/api/cas-anonymes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, tags: form.tags.split(",").map(t => t.trim()).filter(Boolean) })
    })
    if (res.ok) {
      setOpen(false)
      setForm({ titre: "", secteur: "", taille: "", contexte: "", enjeux: "", trajectoire: "", apprentissagesCles: "", tags: "" })
      const updated = await fetch("/api/cas-anonymes").then(r => r.json())
      setCas(updated)
    }
    setSaving(false)
  }

  const filtered = cas.filter(c => {
    const matchSearch = !search || c.titre.toLowerCase().includes(search.toLowerCase()) || c.contexte.toLowerCase().includes(search.toLowerCase())
    const matchSecteur = !filtreSecteur || c.secteur === filtreSecteur
    const matchTaille = !filtreTaille || c.taille === filtreTaille
    return matchSearch && matchSecteur && matchTaille
  })

  const secteurs = Array.from(new Set(cas.map(c => c.secteur).filter(Boolean)))

  return (
    <div className="p-6 lg:p-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bibliothèque de cas</h1>
          <p className="text-muted-foreground mt-1">
            Cas anonymisés pour inspiration transverse — sans comparaison ni benchmark
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />Ajouter un cas</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Ajouter un cas anonymisé</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-2">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
                Assurez-vous que ce cas est bien anonymisé — aucune information permettant d'identifier une organisation ou personne réelle.
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label>Titre *</Label>
                  <Input required value={form.titre} onChange={e => set("titre", e.target.value)} placeholder="Ex: Transformation agile dans une ETI industrielle" />
                </div>
                <div className="space-y-2">
                  <Label>Secteur</Label>
                  <Input value={form.secteur} onChange={e => set("secteur", e.target.value)} placeholder="Ex: Industrie, Services, Santé..." />
                </div>
                <div className="space-y-2">
                  <Label>Taille</Label>
                  <Select value={form.taille} onValueChange={v => set("taille", v)}>
                    <SelectTrigger><SelectValue placeholder="Choisir..." /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(tailleLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Contexte *</Label>
                <Textarea required rows={3} value={form.contexte} onChange={e => set("contexte", e.target.value)} placeholder="Contexte anonymisé de l'organisation..." />
              </div>
              <div className="space-y-2">
                <Label>Enjeux</Label>
                <Textarea rows={2} value={form.enjeux} onChange={e => set("enjeux", e.target.value)} placeholder="Les enjeux principaux de la transformation..." />
              </div>
              <div className="space-y-2">
                <Label>Trajectoire *</Label>
                <Textarea required rows={6} value={form.trajectoire} onChange={e => set("trajectoire", e.target.value)} placeholder="Récit anonymisé de la trajectoire de transformation — tensions, décisions, tournants..." />
              </div>
              <div className="space-y-2">
                <Label>Apprentissages clés *</Label>
                <Textarea required rows={3} value={form.apprentissagesCles} onChange={e => set("apprentissagesCles", e.target.value)} placeholder="Les 2-3 apprentissages les plus importants de ce cas..." />
              </div>
              <div className="space-y-2">
                <Label>Tags <span className="text-muted-foreground text-xs">(séparés par virgules)</span></Label>
                <Input value={form.tags} onChange={e => set("tags", e.target.value)} placeholder="agilité, leadership, résistance au changement..." />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                <Button type="submit" disabled={saving}>{saving ? "Ajout..." : "Ajouter"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg mb-6 text-sm text-indigo-800">
        <strong>Bibliothèque V3</strong> — Inspirations transverses par contexte similaire. Ces cas sont là pour nourrir la réflexion,
        pas pour comparer ou benchmarker.
      </div>

      {/* Filtres */}
      <div className="flex gap-4 items-end mb-6 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={filtreSecteur} onValueChange={setFiltreSecteur}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Secteur" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Tous secteurs</SelectItem>
            {secteurs.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filtreTaille} onValueChange={setFiltreTaille}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Taille" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Toutes tailles</SelectItem>
            {Object.entries(tailleLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <Card key={i} className="animate-pulse h-48" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Library className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Bibliothèque vide</h3>
          <p className="text-muted-foreground mb-6">Aucun cas ne correspond aux filtres, ou la bibliothèque est encore vide.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map(c => {
            const tags = (() => { try { return JSON.parse(c.tags) } catch { return [] } })()
            return (
              <Card
                key={c.id}
                className={`cursor-pointer hover:shadow-md transition-shadow ${selectedCas?.id === c.id ? "ring-2 ring-primary" : ""}`}
                onClick={() => setSelectedCas(selectedCas?.id === c.id ? null : c)}
              >
                <CardHeader>
                  <CardTitle className="text-lg">{c.titre}</CardTitle>
                  <div className="flex gap-2 flex-wrap mt-1">
                    {c.secteur && (
                      <Badge variant="secondary" className="text-xs">
                        <Building className="h-3 w-3 mr-1" />{c.secteur}
                      </Badge>
                    )}
                    {c.taille && (
                      <Badge variant="outline" className="text-xs">{tailleLabels[c.taille] || c.taille}</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-3">{c.contexte}</p>
                  {selectedCas?.id === c.id && (
                    <div className="space-y-4 mt-4 border-t pt-4">
                      {c.enjeux && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Enjeux</p>
                          <p className="text-sm">{c.enjeux}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Trajectoire</p>
                        <p className="text-sm whitespace-pre-wrap">{c.trajectoire}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Apprentissages clés</p>
                        <p className="text-sm bg-green-50 p-3 rounded">{c.apprentissagesCles}</p>
                      </div>
                    </div>
                  )}
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {tags.map((t: string) => (
                        <span key={t} className="px-2 py-0.5 bg-muted rounded-full text-xs text-muted-foreground flex items-center gap-1">
                          <Tag className="h-2.5 w-2.5" />{t}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
