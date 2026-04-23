"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Building2, FolderOpen, Plus, Pencil, ChevronRight } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

export default function OrganisationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [org, setOrg] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [newPerimetreOpen, setNewPerimetreOpen] = useState(false)
  const [editForm, setEditForm] = useState({ nom: "", description: "", contexte: "" })
  const [perimetreForm, setPerimetreForm] = useState({
    nom: "", description: "", enjeux: "", intentions: "", contraintes: "", contextInitial: ""
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadOrg() }, [id])

  async function loadOrg() {
    const res = await fetch(`/api/organisations/${id}`)
    const data = await res.json()
    setOrg(data)
    setEditForm({ nom: data.nom || "", description: data.description || "", contexte: data.contexte || "" })
    setLoading(false)
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await fetch(`/api/organisations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm)
    })
    setEditOpen(false)
    loadOrg()
    setSaving(false)
  }

  async function handleCreatePerimetre(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch("/api/perimetres", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...perimetreForm, organisationId: id })
    })
    if (res.ok) {
      setPerimetreForm({ nom: "", description: "", enjeux: "", intentions: "", contraintes: "", contextInitial: "" })
      setNewPerimetreOpen(false)
      loadOrg()
    }
    setSaving(false)
  }

  if (loading) return <div className="p-8 animate-pulse h-96" />
  if (!org) return <div className="p-8">Organisation introuvable</div>

  return (
    <div className="p-8">
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{org.nom}</h1>
              {org.description && <p className="text-muted-foreground mt-1">{org.description}</p>}
            </div>
          </div>
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Pencil className="h-4 w-4 mr-2" />
                Modifier
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Modifier l'organisation</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEdit} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label>Nom *</Label>
                  <Input required value={editForm.nom} onChange={e => setEditForm(f => ({ ...f, nom: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea rows={3} value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Contexte initial</Label>
                  <Textarea rows={4} value={editForm.contexte} onChange={e => setEditForm(f => ({ ...f, contexte: e.target.value }))} />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Annuler</Button>
                  <Button type="submit" disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer"}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {org.contexte && (
        <Card className="mb-6 bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-blue-900 mb-1">Contexte organisationnel</p>
            <p className="text-sm text-blue-800 whitespace-pre-wrap">{org.contexte}</p>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="perimetres">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="perimetres">
              Périmètres ({org.perimetres?.length ?? 0})
            </TabsTrigger>
          </TabsList>
          <Dialog open={newPerimetreOpen} onOpenChange={setNewPerimetreOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau périmètre
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Créer un périmètre de transformation</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreatePerimetre} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label>Nom *</Label>
                  <Input required placeholder="Ex: Transformation digitale équipe IT" value={perimetreForm.nom} onChange={e => setPerimetreForm(f => ({ ...f, nom: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea rows={2} placeholder="Description courte..." value={perimetreForm.description} onChange={e => setPerimetreForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Enjeux</Label>
                  <Textarea rows={3} placeholder="Quels sont les enjeux de ce périmètre ?" value={perimetreForm.enjeux} onChange={e => setPerimetreForm(f => ({ ...f, enjeux: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Intentions initiales</Label>
                  <Textarea rows={3} placeholder="Quelles étaient les intentions au départ ?" value={perimetreForm.intentions} onChange={e => setPerimetreForm(f => ({ ...f, intentions: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Contraintes</Label>
                  <Textarea rows={2} placeholder="Contraintes connues (temps, budget, culture...)" value={perimetreForm.contraintes} onChange={e => setPerimetreForm(f => ({ ...f, contraintes: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Contexte initial détaillé</Label>
                  <Textarea rows={4} placeholder="Description narrative du point de départ..." value={perimetreForm.contextInitial} onChange={e => setPerimetreForm(f => ({ ...f, contextInitial: e.target.value }))} />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setNewPerimetreOpen(false)}>Annuler</Button>
                  <Button type="submit" disabled={saving}>{saving ? "Création..." : "Créer le périmètre"}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <TabsContent value="perimetres">
          {org.perimetres?.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <FolderOpen className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Aucun périmètre. Créez-en un pour commencer.</p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {org.perimetres?.map((p: any) => (
                <Link key={p.id} href={`/perimetres/${p.id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base">{p.nom}</CardTitle>
                        <div className="flex items-center gap-2">
                          <Badge variant={p.statut === "ACTIF" ? "default" : "secondary"} className="text-xs">
                            {p.statut}
                          </Badge>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {p._count?.objets ?? 0} objet{(p._count?.objets ?? 0) !== 1 ? "s" : ""} d'apprentissage
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
