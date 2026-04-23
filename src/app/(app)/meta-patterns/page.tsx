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
import { Plus, Brain, TrendingDown, Eye, Zap } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

const typePatternConfig = {
  PATTERN_RECURRENT: { label: "Pattern récurrent", icon: TrendingDown, color: "text-blue-600", bg: "bg-blue-50", badge: "default" as const },
  ANGLE_MORT: { label: "Angle mort", icon: Eye, color: "text-amber-600", bg: "bg-amber-50", badge: "secondary" as const },
  FORCE: { label: "Force organisationnelle", icon: Zap, color: "text-green-600", bg: "bg-green-50", badge: "outline" as const },
}

export default function MetaPatternsPage() {
  const [patterns, setPatterns] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ nom: "", description: "", type: "PATTERN_RECURRENT" })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch("/api/meta-patterns").then(r => r.json()).then(data => { setPatterns(data); setLoading(false) })
  }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch("/api/meta-patterns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    })
    if (res.ok) {
      setOpen(false)
      setForm({ nom: "", description: "", type: "PATTERN_RECURRENT" })
      const updated = await fetch("/api/meta-patterns").then(r => r.json())
      setPatterns(updated)
    }
    setSaving(false)
  }

  return (
    <div className="p-6 lg:p-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Méta-apprentissages</h1>
          <p className="text-muted-foreground mt-1">
            Ce que l'organisation apprend sur sa manière d'apprendre — patterns, angles morts, forces
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />Nouveau pattern</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Identifier un méta-pattern</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label>Type de pattern *</Label>
                <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PATTERN_RECURRENT">Pattern récurrent</SelectItem>
                    <SelectItem value="ANGLE_MORT">Angle mort</SelectItem>
                    <SelectItem value="FORCE">Force organisationnelle</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Nom *</Label>
                <Input required value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} placeholder="Ex: Résistance au feedback ascendant..." />
              </div>
              <div className="space-y-2">
                <Label>Description *</Label>
                <Textarea required rows={4} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Décrivez ce pattern, dans quels contextes il apparaît..." />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                <Button type="submit" disabled={saving}>{saving ? "Création..." : "Créer"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg mb-8 text-sm text-indigo-800">
        <strong>Méta-apprentissage</strong> — Niveau V2 de la plateforme. Les méta-patterns émergent de l'observation transversale
        de plusieurs périmètres. Ils révèlent comment l'organisation apprend (ou n'apprend pas).
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">{[...Array(4)].map((_, i) => <Card key={i} className="animate-pulse h-40" />)}</div>
      ) : patterns.length === 0 ? (
        <div className="text-center py-20">
          <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Aucun méta-pattern</h3>
          <p className="text-muted-foreground mb-6">
            Les méta-patterns émergent après observation de plusieurs cycles d'apprentissage.
          </p>
        </div>
      ) : (
        <>
          {Object.entries(typePatternConfig).map(([type, cfg]) => {
            const items = patterns.filter(p => p.type === type)
            if (items.length === 0) return null
            const Icon = cfg.icon
            return (
              <div key={type} className="mb-8">
                <h2 className={`text-lg font-semibold mb-4 flex items-center gap-2 ${cfg.color}`}>
                  <Icon className="h-5 w-5" />
                  {cfg.label} ({items.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {items.map(p => (
                    <Card key={p.id} className={`${cfg.bg} border-0`}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">{p.nom}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-3">{p.description}</p>
                        {p.objets?.length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">
                              Objets reliés ({p.objets.length}) :
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {p.objets.slice(0, 5).map((o: any) => (
                                <Link key={o.id} href={`/objets/${o.id}`}>
                                  <Badge variant="outline" className="text-xs cursor-pointer hover:bg-background">
                                    {o.titre}
                                  </Badge>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          {format(new Date(p.createdAt), "d MMM yyyy", { locale: fr })}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
