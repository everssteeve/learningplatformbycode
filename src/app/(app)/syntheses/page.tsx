"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, BookOpen, Calendar, Pencil, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

export default function SynthesesPage() {
  const [syntheses, setSyntheses] = useState<any[]>([])
  const [perimetres, setPerimetres] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editData, setEditData] = useState<any>(null)
  const [filtrePerimetre, setFiltrePerimetre] = useState("TOUS")
  const [form, setForm] = useState({
    perimetreId: "", titre: "", contenu: "", dateDebut: "", dateFin: "", themes: ""
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([fetch("/api/syntheses").then(r => r.json()), fetch("/api/perimetres").then(r => r.json())])
      .then(([s, p]) => { setSyntheses(s); setPerimetres(p); setLoading(false) })
  }, [])

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, themes: form.themes ? form.themes.split(",").map(t => t.trim()) : [] }
    if (editData) {
      await fetch(`/api/syntheses/${editData.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
    } else {
      await fetch("/api/syntheses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
    }
    setOpen(false)
    setEditData(null)
    setForm({ perimetreId: "", titre: "", contenu: "", dateDebut: "", dateFin: "", themes: "" })
    const res = await fetch("/api/syntheses")
    setSyntheses(await res.json())
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer cette synthèse ?")) return
    await fetch(`/api/syntheses/${id}`, { method: "DELETE" })
    setSyntheses(s => s.filter(x => x.id !== id))
  }

  function openEdit(s: any) {
    setEditData(s)
    setForm({
      perimetreId: s.perimetreId,
      titre: s.titre,
      contenu: s.contenu,
      dateDebut: s.dateDebut.split("T")[0],
      dateFin: s.dateFin.split("T")[0],
      themes: s.themes ? JSON.parse(s.themes).join(", ") : ""
    })
    setOpen(true)
  }

  const filtered = syntheses.filter(s =>
    filtrePerimetre === "TOUS" || s.perimetreId === filtrePerimetre
  )

  return (
    <div className="p-6 lg:p-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Synthèses de période</h1>
          <p className="text-muted-foreground mt-1">Synthèses narratives à période paramétrable</p>
        </div>
        <Dialog open={open} onOpenChange={o => { setOpen(o); if (!o) { setEditData(null); setForm({ perimetreId: "", titre: "", contenu: "", dateDebut: "", dateFin: "", themes: "" }) } }}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />Nouvelle synthèse</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editData ? "Modifier la synthèse" : "Créer une synthèse"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label>Périmètre *</Label>
                <Select value={form.perimetreId} onValueChange={v => set("perimetreId", v)}>
                  <SelectTrigger><SelectValue placeholder="Choisir..." /></SelectTrigger>
                  <SelectContent>
                    {perimetres.map(p => <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Titre *</Label>
                <Input required value={form.titre} onChange={e => set("titre", e.target.value)} placeholder="Ex: Synthèse Q1 2025..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Début de période *</Label>
                  <Input required type="date" value={form.dateDebut} onChange={e => set("dateDebut", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Fin de période *</Label>
                  <Input required type="date" value={form.dateFin} onChange={e => set("dateFin", e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Contenu narratif *</Label>
                <Textarea required rows={8} value={form.contenu} onChange={e => set("contenu", e.target.value)} placeholder="Racontez ce qui s'est passé sur cette période — tensions traversées, décisions prises, apprentissages émergents..." />
              </div>
              <div className="space-y-2">
                <Label>Thèmes / mots-clés <span className="text-muted-foreground text-xs">(séparés par des virgules)</span></Label>
                <Input value={form.themes} onChange={e => set("themes", e.target.value)} placeholder="agilité, leadership, communication..." />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                <Button type="submit" disabled={saving}>{saving ? "Enregistrement..." : editData ? "Modifier" : "Créer"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtre périmètre */}
      <div className="flex gap-3 mb-6 items-center">
        <Label className="text-sm">Filtrer :</Label>
        <Select value={filtrePerimetre} onValueChange={setFiltrePerimetre}>
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TOUS">Tous les périmètres</SelectItem>
            {perimetres.map(p => <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <Card key={i} className="animate-pulse h-40" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Aucune synthèse. Créez votre première synthèse narrative.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(s => {
            const themes = s.themes ? (() => { try { return JSON.parse(s.themes) } catch { return [] } })() : []
            return (
              <Card key={s.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{s.titre}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {format(new Date(s.dateDebut), "d MMM yyyy", { locale: fr })} → {format(new Date(s.dateFin), "d MMM yyyy", { locale: fr })}
                        {s.perimetre && <span className="mx-1">·</span>}
                        {s.perimetre?.nom}
                      </CardDescription>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" aria-label="Modifier" onClick={() => openEdit(s)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-destructive" aria-label="Supprimer" onClick={() => handleDelete(s.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap mb-4">{s.contenu}</p>
                  {themes.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {themes.map((t: string) => (
                        <span key={t} className="px-2 py-0.5 bg-muted rounded-full text-xs text-muted-foreground">
                          #{t}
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
