"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, Users, Wand2, Pencil, FileText } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

export default function OnboardingPage() {
  const searchParams = useSearchParams()
  const perimetreIdParam = searchParams.get("perimetreId") || ""

  const [onboardings, setOnboardings] = useState<any[]>([])
  const [perimetres, setPerimetres] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [viewId, setViewId] = useState<string | null>(null)
  const [form, setForm] = useState({ perimetreId: perimetreIdParam, titre: "", rolesCibles: ["COACH"] })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([fetch("/api/onboarding").then(r => r.json()), fetch("/api/perimetres").then(r => r.json())])
      .then(([o, p]) => { setOnboardings(o); setPerimetres(p); setLoading(false) })
  }, [])

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    })
    if (res.ok) {
      const data = await res.json()
      setOpen(false)
      const updated = await fetch("/api/onboarding").then(r => r.json())
      setOnboardings(updated)
      setViewId(data.id)
    }
    setSaving(false)
  }

  const viewData = onboardings.find(o => o.id === viewId)
  const roleColors: Record<string, string> = { COACH: "default", LECTEUR: "secondary", SPONSOR: "outline" }

  return (
    <div className="p-6 lg:p-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Onboarding narratif</h1>
          <p className="text-muted-foreground mt-1">
            Générez un récit de passation de contexte pour un nouveau coach ou sponsor
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Wand2 className="h-4 w-4 mr-2" />
              Générer un onboarding
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Générer un onboarding narratif</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleGenerate} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label>Périmètre source *</Label>
                <Select value={form.perimetreId} onValueChange={v => setForm(f => ({ ...f, perimetreId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Choisir un périmètre..." /></SelectTrigger>
                  <SelectContent>
                    {perimetres.map(p => <SelectItem key={p.id} value={p.id}>{p.nom}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Titre (optionnel)</Label>
                <Input value={form.titre} onChange={e => setForm(f => ({ ...f, titre: e.target.value }))} placeholder="Sera généré automatiquement si vide" />
              </div>
              <div className="space-y-2">
                <Label>Rôles cibles</Label>
                <div className="flex gap-2 flex-wrap">
                  {["COACH", "LECTEUR", "GARDIEN", "SPONSOR"].map(role => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setForm(f => ({
                        ...f,
                        rolesCibles: f.rolesCibles.includes(role)
                          ? f.rolesCibles.filter(r => r !== role)
                          : [...f.rolesCibles, role]
                      }))}
                      className={`px-3 py-1 rounded-full text-sm border transition-all ${
                        form.rolesCibles.includes(role)
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border text-muted-foreground hover:border-primary"
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground">
                <p>Le contenu sera généré automatiquement depuis les artefacts du périmètre : contexte, décisions, apprentissages clés.</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                <Button type="submit" disabled={!form.perimetreId || saving}>
                  {saving ? "Génération..." : "Générer"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Vue détail */}
      {viewData && (
        <Card className="mb-8 border-primary/20 bg-primary/5">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>{viewData.titre}</CardTitle>
                <CardDescription className="mt-1">
                  {viewData.perimetre?.nom} · v{viewData.version} · {format(new Date(viewData.createdAt), "d MMM yyyy", { locale: fr })}
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setViewId(null)}>✕</Button>
            </div>
            <div className="flex gap-2 mt-2">
              {(() => { try { return JSON.parse(viewData.rolesCibles) } catch { return [] } })().map((r: string) => (
                <Badge key={r} variant={(roleColors[r] || "outline") as any}>{r}</Badge>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap text-sm leading-relaxed font-sans bg-transparent p-0 border-0">{viewData.contenu}</pre>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Liste */}
      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <Card key={i} className="animate-pulse h-24" />)}</div>
      ) : onboardings.length === 0 ? (
        <div className="text-center py-20">
          <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Aucun onboarding généré. Créez-en un depuis un périmètre.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {onboardings.map(o => {
            const roles = (() => { try { return JSON.parse(o.rolesCibles) } catch { return [] } })()
            return (
              <Card key={o.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setViewId(o.id)}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{o.titre}</CardTitle>
                      <CardDescription>{o.perimetre?.nom}</CardDescription>
                    </div>
                    <Badge variant="outline">v{o.version}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-1 flex-wrap mb-2">
                    {roles.map((r: string) => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(o.createdAt), "d MMM yyyy", { locale: fr })}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
