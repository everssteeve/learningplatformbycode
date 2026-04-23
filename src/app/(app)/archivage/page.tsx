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
import { Plus, Archive, Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

export default function ArchivagePage() {
  const [archives, setArchives] = useState<any[]>([])
  const [perimetres, setPerimetres] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editData, setEditData] = useState<any>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [filtrePerimetre, setFiltrePerimetre] = useState("TOUS")
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    perimetreId: "", titre: "", recit: "", periodeDebut: "", periodeFin: "",
    apprentissagesCles: "", decisionsCles: ""
  })

  useEffect(() => {
    Promise.all([
      fetch("/api/archivage").then(r => r.json()),
      fetch("/api/perimetres").then(r => r.json()),
    ]).then(([a, p]) => { setArchives(a); setPerimetres(p); setLoading(false) })
  }, [])

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  function openCreate() {
    setEditData(null)
    setForm({ perimetreId: "", titre: "", recit: "", periodeDebut: "", periodeFin: "", apprentissagesCles: "", decisionsCles: "" })
    setOpen(true)
  }

  function openEdit(a: any) {
    setEditData(a)
    const apCles = (() => { try { return JSON.parse(a.apprentissagesCles ?? "[]").join(", ") } catch { return "" } })()
    const dCles = (() => { try { return JSON.parse(a.decisionsCles ?? "[]").join(", ") } catch { return "" } })()
    setForm({
      perimetreId: a.perimetreId,
      titre: a.titre,
      recit: a.recit,
      periodeDebut: a.periodeDebut ? a.periodeDebut.slice(0, 10) : "",
      periodeFin: a.periodeFin ? a.periodeFin.slice(0, 10) : "",
      apprentissagesCles: apCles,
      decisionsCles: dCles,
    })
    setOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const payload = {
      ...form,
      apprentissagesCles: form.apprentissagesCles ? form.apprentissagesCles.split(",").map(s => s.trim()).filter(Boolean) : [],
      decisionsCles: form.decisionsCles ? form.decisionsCles.split(",").map(s => s.trim()).filter(Boolean) : [],
    }
    if (editData) {
      const r = await fetch(`/api/archivage/${editData.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
      })
      const updated = await r.json()
      setArchives(prev => prev.map(a => a.id === updated.id ? updated : a))
    } else {
      const r = await fetch("/api/archivage", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
      })
      const created = await r.json()
      setArchives(prev => [created, ...prev])
    }
    setSaving(false)
    setOpen(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer cet archivage narratif ?")) return
    await fetch(`/api/archivage/${id}`, { method: "DELETE" })
    setArchives(prev => prev.filter(a => a.id !== id))
  }

  const filtered = archives.filter(a =>
    filtrePerimetre === "TOUS" || a.perimetreId === filtrePerimetre
  )

  return (
    <div className="p-6 lg:p-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Archivage narratif</h1>
          <p className="text-muted-foreground mt-1">Clôture narrative des trajectoires de transformation</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />Nouvel archivage
        </Button>
      </div>

      {/* Filtre */}
      <div className="flex gap-4 items-end mb-6">
        <div className="space-y-1">
          <Label className="text-sm">Périmètre</Label>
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
      </div>

      {/* Liste */}
      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <Card key={i} className="animate-pulse h-32" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Archive className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">Aucun archivage narratif</p>
          <p className="text-sm mt-1">Documentez la clôture d'une trajectoire de transformation.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(a => {
            const isExpanded = expanded === a.id
            const apCles = (() => { try { return JSON.parse(a.apprentissagesCles ?? "[]") as string[] } catch { return [] } })()
            const dCles = (() => { try { return JSON.parse(a.decisionsCles ?? "[]") as string[] } catch { return [] } })()
            return (
              <Card key={a.id} className="transition-shadow hover:shadow-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-base">{a.titre}</CardTitle>
                        {a.perimetre && (
                          <Badge variant="outline" className="text-xs">{a.perimetre.nom}</Badge>
                        )}
                      </div>
                      {(a.periodeDebut || a.periodeFin) && (
                        <CardDescription className="mt-1">
                          {a.periodeDebut && format(new Date(a.periodeDebut), "d MMM yyyy", { locale: fr })}
                          {a.periodeDebut && a.periodeFin && " → "}
                          {a.periodeFin && format(new Date(a.periodeFin), "d MMM yyyy", { locale: fr })}
                        </CardDescription>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(a)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(a.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setExpanded(isExpanded ? null : a.id)}>
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                {isExpanded && (
                  <CardContent className="pt-0 space-y-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Récit narratif</p>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{a.recit}</p>
                    </div>
                    {apCles.length > 0 && (
                      <div className="p-3 rounded-md bg-green-50 border border-green-100">
                        <p className="text-xs font-semibold uppercase tracking-wide text-green-700 mb-2">Apprentissages clés</p>
                        <ul className="text-sm space-y-1">
                          {apCles.map((ap: string, i: number) => (
                            <li key={i} className="flex gap-2"><span className="text-green-500">→</span> {ap}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {dCles.length > 0 && (
                      <div className="p-3 rounded-md bg-purple-50 border border-purple-100">
                        <p className="text-xs font-semibold uppercase tracking-wide text-purple-700 mb-2">Décisions clés</p>
                        <ul className="text-sm space-y-1">
                          {dCles.map((d: string, i: number) => (
                            <li key={i} className="flex gap-2"><span className="text-purple-500">→</span> {d}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Créé le {format(new Date(a.createdAt), "d MMMM yyyy", { locale: fr })}
                    </p>
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {/* Dialog création/édition */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editData ? "Modifier l'archivage" : "Nouvel archivage narratif"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1">
              <Label>Périmètre *</Label>
              <Select value={form.perimetreId} onValueChange={v => set("perimetreId", v)} required>
                <SelectTrigger><SelectValue placeholder="Sélectionner un périmètre" /></SelectTrigger>
                <SelectContent>
                  {perimetres.map(p => <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Titre *</Label>
              <Input value={form.titre} onChange={e => set("titre", e.target.value)} placeholder="Nom de cet archivage" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Début de la période</Label>
                <Input type="date" value={form.periodeDebut} onChange={e => set("periodeDebut", e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Fin de la période</Label>
                <Input type="date" value={form.periodeFin} onChange={e => set("periodeFin", e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Récit narratif *</Label>
              <Textarea
                value={form.recit}
                onChange={e => set("recit", e.target.value)}
                placeholder="Racontez la trajectoire de transformation : contexte, évolution, clôture..."
                rows={8}
                required
              />
            </div>
            <div className="space-y-1">
              <Label>Apprentissages clés <span className="text-muted-foreground text-xs">(séparés par des virgules)</span></Label>
              <Textarea
                value={form.apprentissagesCles}
                onChange={e => set("apprentissagesCles", e.target.value)}
                placeholder="Apprentissage 1, Apprentissage 2, ..."
                rows={3}
              />
            </div>
            <div className="space-y-1">
              <Label>Décisions clés <span className="text-muted-foreground text-xs">(séparées par des virgules)</span></Label>
              <Textarea
                value={form.decisionsCles}
                onChange={e => set("decisionsCles", e.target.value)}
                placeholder="Décision 1, Décision 2, ..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
