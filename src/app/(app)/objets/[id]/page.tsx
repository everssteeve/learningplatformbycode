"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Link2, History, Pencil, Trash2, Plus, AlertCircle, Lightbulb, TrendingUp, FlaskConical, BookOpen } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import Link from "next/link"

const typeConfig = {
  TENSION: { label: "Tension", badge: "tension" as const, icon: AlertCircle, color: "text-red-600" },
  HYPOTHESE: { label: "Hypothèse", badge: "hypothese" as const, icon: Lightbulb, color: "text-blue-600" },
  DECISION: { label: "Décision", badge: "decision" as const, icon: TrendingUp, color: "text-purple-600" },
  EXPERIMENTATION: { label: "Expérimentation", badge: "experimentation" as const, icon: FlaskConical, color: "text-amber-600" },
  APPRENTISSAGE: { label: "Apprentissage", badge: "apprentissage" as const, icon: BookOpen, color: "text-green-600" },
}

const natureLabels: Record<string, string> = {
  GENERE: "génère",
  VALIDE: "valide",
  CONTREDIT: "contredit",
  APPROFONDIT: "approfondit",
  TRANSFORME: "transforme"
}

const maturiteLabels: Record<string, string> = {
  EMERGENT: "Émergent",
  STABILISE: "Stabilisé",
  REMIS_EN_QUESTION: "Remis en question"
}

export default function ObjetDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [objet, setObjet] = useState<any>(null)
  const [objetsPerimetre, setObjetsPerimetre] = useState<any[]>([])
  const [questions, setQuestions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [lienOpen, setLienOpen] = useState(false)
  const [editForm, setEditForm] = useState<any>({})
  const [lienForm, setLienForm] = useState({ cibleId: "", nature: "GENERE", description: "" })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadObjet() }, [id])

  async function loadObjet() {
    const res = await fetch(`/api/objets/${id}`)
    const data = await res.json()
    setObjet(data)
    setEditForm({
      titre: data.titre,
      contenu: data.contenu,
      visibilite: data.visibilite,
      intention: data.intention || "",
      conditionsValidite: data.conditionsValidite || "",
      raisonEtre: data.raisonEtre || "",
      maturite: data.maturite || "EMERGENT",
      statut: data.statut || "EN_COURS",
      hypotheseDepart: data.hypotheseDepart || "",
      resultats: data.resultats || "",
      raisonReformulation: ""
    })
    // Charger autres objets du même périmètre pour les liens
    if (data.perimetre?.id) {
      const objRes = await fetch(`/api/objets?perimetreId=${data.perimetre.id}`)
      const objData = await objRes.json()
      setObjetsPerimetre(objData.filter((o: any) => o.id !== id))
    }
    const qRes = await fetch(`/api/questions-guides?typeObjet=${data.type}`)
    setQuestions(await qRes.json())
    setLoading(false)
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await fetch(`/api/objets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm)
    })
    setEditOpen(false)
    loadObjet()
    setSaving(false)
  }

  async function handleDelete() {
    if (!confirm("Supprimer cet objet ? Cette action est irréversible.")) return
    await fetch(`/api/objets/${id}`, { method: "DELETE" })
    router.back()
  }

  async function handleAddLien(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await fetch(`/api/objets/${id}/liens`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lienForm)
    })
    setLienOpen(false)
    setLienForm({ cibleId: "", nature: "GENERE", description: "" })
    loadObjet()
    setSaving(false)
  }

  if (loading) return <div className="p-8"><div className="animate-pulse h-96" /></div>
  if (!objet || objet.error) return <div className="p-8">Objet introuvable</div>

  const config = typeConfig[objet.type as keyof typeof typeConfig]
  const Icon = config?.icon || BookOpen

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />Retour
      </Button>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center mt-1 ${
            objet.type === "TENSION" ? "bg-red-100" :
            objet.type === "HYPOTHESE" ? "bg-blue-100" :
            objet.type === "DECISION" ? "bg-purple-100" :
            objet.type === "EXPERIMENTATION" ? "bg-amber-100" : "bg-green-100"
          }`}>
            <Icon className={`h-6 w-6 ${config?.color}`} />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={config?.badge}>{config?.label}</Badge>
              {objet.maturite && (
                <Badge variant={objet.maturite.toLowerCase() as any}>{maturiteLabels[objet.maturite]}</Badge>
              )}
              {objet.statut && objet.type === "EXPERIMENTATION" && (
                <Badge variant="outline">{objet.statut.replace("_", " ")}</Badge>
              )}
              <Badge variant={objet.visibilite === "PRIVE" ? "destructive" : "outline"} className="text-xs">
                {objet.visibilite === "PRIVE" ? "Privé" : objet.visibilite === "PARTAGE" ? "Partagé" : "Organisation"}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold">{objet.titre}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Par {objet.auteur?.name || objet.auteur?.email} · {format(new Date(objet.createdAt), "d MMMM yyyy", { locale: fr })}
              {objet.perimetre && (
                <> · <Link href={`/perimetres/${objet.perimetre.id}`} className="underline hover:no-underline">{objet.perimetre.nom}</Link></>
              )}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm"><Pencil className="h-4 w-4 mr-2" />Modifier</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Modifier l'objet</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEdit} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label>Titre</Label>
                  <Input value={editForm.titre} onChange={e => setEditForm((f: any) => ({ ...f, titre: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Contenu</Label>
                  <Textarea rows={5} value={editForm.contenu} onChange={e => setEditForm((f: any) => ({ ...f, contenu: e.target.value }))} />
                </div>
                {objet.type === "APPRENTISSAGE" && (
                  <>
                    <div className="space-y-2">
                      <Label>Raison de la reformulation</Label>
                      <Input value={editForm.raisonReformulation} onChange={e => setEditForm((f: any) => ({ ...f, raisonReformulation: e.target.value }))} placeholder="Pourquoi cette mise à jour ?" />
                      <p className="text-xs text-muted-foreground">La version précédente sera conservée dans l'historique.</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Niveau de maturité</Label>
                      <Select value={editForm.maturite} onValueChange={v => setEditForm((f: any) => ({ ...f, maturite: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="EMERGENT">Émergent</SelectItem>
                          <SelectItem value="STABILISE">Stabilisé</SelectItem>
                          <SelectItem value="REMIS_EN_QUESTION">Remis en question</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
                {objet.type === "DECISION" && (
                  <>
                    <div className="space-y-2">
                      <Label>Intention</Label>
                      <Textarea rows={2} value={editForm.intention} onChange={e => setEditForm((f: any) => ({ ...f, intention: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Conditions de validité</Label>
                      <Textarea rows={2} value={editForm.conditionsValidite} onChange={e => setEditForm((f: any) => ({ ...f, conditionsValidite: e.target.value }))} />
                    </div>
                  </>
                )}
                {objet.type === "EXPERIMENTATION" && (
                  <>
                    <div className="space-y-2">
                      <Label>Résultats</Label>
                      <Textarea rows={2} value={editForm.resultats} onChange={e => setEditForm((f: any) => ({ ...f, resultats: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Statut</Label>
                      <Select value={editForm.statut} onValueChange={v => setEditForm((f: any) => ({ ...f, statut: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="EN_COURS">En cours</SelectItem>
                          <SelectItem value="TERMINEE">Terminée</SelectItem>
                          <SelectItem value="ABANDONNEE">Abandonnée</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
                <div className="space-y-2">
                  <Label>Visibilité</Label>
                  <Select value={editForm.visibilite} onValueChange={v => setEditForm((f: any) => ({ ...f, visibilite: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PRIVE">Privé</SelectItem>
                      <SelectItem value="PARTAGE">Partagé</SelectItem>
                      <SelectItem value="ORGANISATION">Organisation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Annuler</Button>
                  <Button type="submit" disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer"}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          <Button variant="ghost" size="sm" className="text-destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contenu */}
          <Card>
            <CardContent className="p-6">
              <p className="text-base leading-relaxed whitespace-pre-wrap">{objet.contenu}</p>
            </CardContent>
          </Card>

          {/* Champs spécifiques Décision */}
          {objet.type === "DECISION" && (objet.intention || objet.raisonEtre || objet.conditionsValidite) && (
            <Card className="bg-purple-50 border-purple-200">
              <CardContent className="p-6 space-y-4">
                {objet.intention && (
                  <div>
                    <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1">Intention</p>
                    <p className="text-sm text-purple-900">{objet.intention}</p>
                  </div>
                )}
                {objet.raisonEtre && (
                  <>
                    <Separator className="bg-purple-200" />
                    <div>
                      <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1">Raison d'être</p>
                      <p className="text-sm text-purple-900">{objet.raisonEtre}</p>
                    </div>
                  </>
                )}
                {objet.conditionsValidite && (
                  <>
                    <Separator className="bg-purple-200" />
                    <div>
                      <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1">Conditions de validité</p>
                      <p className="text-sm text-purple-900 italic">{objet.conditionsValidite}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Champs spécifiques Expérimentation */}
          {objet.type === "EXPERIMENTATION" && (objet.hypotheseDepart || objet.resultats) && (
            <Card className="bg-amber-50 border-amber-200">
              <CardContent className="p-6 space-y-4">
                {objet.hypotheseDepart && (
                  <div>
                    <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">Hypothèse de départ</p>
                    <p className="text-sm text-amber-900">{objet.hypotheseDepart}</p>
                  </div>
                )}
                {objet.resultats && (
                  <>
                    <Separator className="bg-amber-200" />
                    <div>
                      <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">Résultats observés</p>
                      <p className="text-sm text-amber-900">{objet.resultats}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Reformulations (historisation V1) */}
          {objet.type === "APPRENTISSAGE" && objet.reformulations?.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <History className="h-4 w-4" />
                  Historique des reformulations ({objet.reformulations.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {objet.reformulations.map((r: any, i: number) => (
                    <div key={r.id} className="border-l-2 border-muted pl-4 py-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-muted-foreground">
                          Version {i + 1} · {format(new Date(r.createdAt), "d MMM yyyy 'à' HH:mm", { locale: fr })}
                        </span>
                        {r.raison && <span className="text-xs text-muted-foreground italic">— {r.raison}</span>}
                      </div>
                      <p className="text-sm text-muted-foreground">{r.contenu}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Liens */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Link2 className="h-4 w-4" />
                  Liens avec d'autres objets ({(objet.liensSource?.length ?? 0) + (objet.liensCible?.length ?? 0)})
                </CardTitle>
                <Dialog open={lienOpen} onOpenChange={setLienOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm"><Plus className="h-3 w-3 mr-1" />Ajouter</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Créer un lien</DialogTitle></DialogHeader>
                    <form onSubmit={handleAddLien} className="space-y-4 mt-2">
                      <div className="space-y-2">
                        <Label>Nature du lien *</Label>
                        <Select value={lienForm.nature} onValueChange={v => setLienForm(f => ({ ...f, nature: v }))}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="GENERE">Génère</SelectItem>
                            <SelectItem value="VALIDE">Valide</SelectItem>
                            <SelectItem value="CONTREDIT">Contredit</SelectItem>
                            <SelectItem value="APPROFONDIT">Approfondit</SelectItem>
                            <SelectItem value="TRANSFORME">Transforme</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Objet cible *</Label>
                        <Select value={lienForm.cibleId} onValueChange={v => setLienForm(f => ({ ...f, cibleId: v }))}>
                          <SelectTrigger><SelectValue placeholder="Choisir un objet..." /></SelectTrigger>
                          <SelectContent>
                            {objetsPerimetre.map(o => (
                              <SelectItem key={o.id} value={o.id}>
                                [{o.type}] {o.titre}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Description (optionnel)</Label>
                        <Input value={lienForm.description} onChange={e => setLienForm(f => ({ ...f, description: e.target.value }))} placeholder="Précisez le lien..." />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setLienOpen(false)}>Annuler</Button>
                        <Button type="submit" disabled={!lienForm.cibleId || saving}>Créer le lien</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {(objet.liensSource?.length === 0 && objet.liensCible?.length === 0) ? (
                <p className="text-sm text-muted-foreground">Aucun lien défini. Les liens permettent de tracer la narrative entre objets.</p>
              ) : (
                <div className="space-y-2">
                  {objet.liensSource?.map((l: any) => (
                    <div key={l.id} className="flex items-center gap-2 text-sm p-2 bg-muted/50 rounded">
                      <span className="font-medium text-primary">Cet objet</span>
                      <span className="text-muted-foreground italic">{natureLabels[l.nature] || l.nature}</span>
                      <Link href={`/objets/${l.cible?.id}`} className="font-medium hover:underline">
                        {l.cible?.titre}
                      </Link>
                      <Badge variant="outline" className="text-xs">{l.cible?.type}</Badge>
                    </div>
                  ))}
                  {objet.liensCible?.map((l: any) => (
                    <div key={l.id} className="flex items-center gap-2 text-sm p-2 bg-muted/50 rounded">
                      <Link href={`/objets/${l.source?.id}`} className="font-medium hover:underline">
                        {l.source?.titre}
                      </Link>
                      <span className="text-muted-foreground italic">{natureLabels[l.nature] || l.nature}</span>
                      <span className="font-medium text-primary">cet objet</span>
                      <Badge variant="outline" className="text-xs">{l.source?.type}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Colonne latérale */}
        <div className="space-y-4">
          {/* Questions guides */}
          {questions.length > 0 && (
            <Card className="border-dashed">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs text-muted-foreground uppercase tracking-wide">Questions-guides</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {questions.map(q => (
                    <li key={q.id} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-primary mt-0.5 shrink-0">→</span>
                      <span>{q.question}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
