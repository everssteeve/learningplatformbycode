"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ArrowLeft, Shield, Users, Pencil, AlertCircle, Lightbulb,
  TrendingUp, FlaskConical, BookOpen, Plus, FileText, GitBranch
} from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

const typeConfig = {
  TENSION: { label: "Tensions", icon: AlertCircle, badge: "tension" as const, color: "text-red-600" },
  HYPOTHESE: { label: "Hypothèses", icon: Lightbulb, badge: "hypothese" as const, color: "text-blue-600" },
  DECISION: { label: "Décisions", icon: TrendingUp, badge: "decision" as const, color: "text-purple-600" },
  EXPERIMENTATION: { label: "Expérimentations", icon: FlaskConical, badge: "experimentation" as const, color: "text-amber-600" },
  APPRENTISSAGE: { label: "Apprentissages", icon: BookOpen, badge: "apprentissage" as const, color: "text-green-600" },
}

const maturiteLabels: Record<string, string> = {
  EMERGENT: "Émergent",
  STABILISE: "Stabilisé",
  REMIS_EN_QUESTION: "Remis en question"
}

export default function PerimetreDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [perimetre, setPerimetre] = useState<any>(null)
  const [objets, setObjets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [charteDialog, setCharteDialog] = useState(false)
  const [membreDialog, setMembreDialog] = useState(false)
  const [membreForm, setMembreForm] = useState({ email: "", role: "LECTEUR" })
  const [casSimilaires, setCasSimilaires] = useState<any[]>([])

  useEffect(() => { loadData() }, [id])

  async function loadData() {
    const [perRes, objRes] = await Promise.all([
      fetch(`/api/perimetres/${id}`),
      fetch(`/api/objets?perimetreId=${id}`)
    ])
    setPerimetre(await perRes.json())
    setObjets(await objRes.json())
    setLoading(false)
    // Charger les cas similaires en arrière-plan
    fetch(`/api/cas-anonymes/similaires?perimetreId=${id}`)
      .then(r => r.ok ? r.json() : [])
      .then(setCasSimilaires)
      .catch(() => {})
  }

  async function acceptCharte() {
    await fetch(`/api/perimetres/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ charteAcceptee: true })
    })
    setCharteDialog(false)
    loadData()
  }

  async function addMembre(e: React.FormEvent) {
    e.preventDefault()
    await fetch(`/api/perimetres/${id}/membres`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(membreForm)
    })
    setMembreDialog(false)
    setMembreForm({ email: "", role: "LECTEUR" })
    loadData()
  }

  if (loading) return <div className="p-8"><div className="animate-pulse h-96" /></div>
  if (!perimetre || perimetre.error) return <div className="p-8">Périmètre introuvable</div>

  const objetsByType = Object.entries(typeConfig).map(([type, config]) => ({
    type,
    config,
    items: objets.filter(o => o.type === type)
  }))

  const monRole = perimetre.membres?.find((m: any) => m.userId === perimetre.id)?.role || "COACH"

  return (
    <div className="p-8">
      <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />Retour
      </Button>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight">{perimetre.nom}</h1>
            <Badge variant={perimetre.statut === "ACTIF" ? "default" : "secondary"}>{perimetre.statut}</Badge>
          </div>
          <p className="text-muted-foreground">{perimetre.organisation?.nom}</p>
          {perimetre.parent && (
            <p className="text-sm text-muted-foreground mt-1">
              Sous-périmètre de : <Link href={`/perimetres/${perimetre.parent.id}`} className="underline">{perimetre.parent.nom}</Link>
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {!perimetre.charteAcceptee && (
            <Dialog open={charteDialog} onOpenChange={setCharteDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="text-amber-700 border-amber-300">
                  <Shield className="h-4 w-4 mr-2" />
                  Charte à accepter
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Charte d'usage et d'éthique</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2 text-sm text-muted-foreground">
                  <p>En utilisant cet espace de transformation, vous vous engagez à :</p>
                  <ul className="space-y-2 list-none">
                    {[
                      "Respecter la confidentialité des informations partagées",
                      "Ne jamais utiliser les données pour évaluer ou comparer des individus",
                      "Distinguer les observations des interprétations",
                      "Maintenir une posture de curiosité plutôt que de jugement",
                      "Contribuer à la mémoire collective avec honnêteté",
                      "Signaler tout usage contraire à l'esprit de cet espace"
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-green-600 mt-0.5">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="font-medium text-foreground">
                    Cette plateforme ne mesure pas les équipes. Elle rend visibles les trajectoires, les décisions et les apprentissages.
                  </p>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setCharteDialog(false)}>Annuler</Button>
                  <Button onClick={acceptCharte}>J'accepte la charte</Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
          {perimetre.charteAcceptee && (
            <Badge variant="outline" className="text-green-700 border-green-300 gap-1">
              <Shield className="h-3 w-3" /> Charte acceptée
            </Badge>
          )}
          <Button variant="outline" size="sm" asChild>
            <Link href={`/timeline?perimetreId=${id}`}>
              <FileText className="h-4 w-4 mr-2" />Timeline
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/heritage?perimetreId=${id}`}>
              <GitBranch className="h-4 w-4 mr-2" />Héritage
            </Link>
          </Button>
        </div>
      </div>

      {/* Contexte */}
      {(perimetre.enjeux || perimetre.intentions || perimetre.contraintes || perimetre.contextInitial) && (
        <div className="grid gap-4 md:grid-cols-2 mb-6">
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
      )}

      {/* Objets par type */}
      <Tabs defaultValue="APPRENTISSAGE">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            {Object.entries(typeConfig).map(([type, config]) => (
              <TabsTrigger key={type} value={type}>
                {config.label} ({objets.filter(o => o.type === type).length})
              </TabsTrigger>
            ))}
            <TabsTrigger value="membres">Membres</TabsTrigger>
          </TabsList>
          <Button size="sm" asChild>
            <Link href={`/objets/nouveau?perimetreId=${id}`}>
              <Plus className="h-4 w-4 mr-2" />
              Nouvel objet
            </Link>
          </Button>
        </div>

        {objetsByType.map(({ type, config, items }) => {
          const Icon = config.icon
          return (
            <TabsContent key={type} value={type}>
              {items.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                  <Icon className={`h-10 w-10 mx-auto mb-3 ${config.color}`} />
                  <p className="text-muted-foreground">Aucun{type === "TENSION" ? "e" : ""} {config.label.toLowerCase().slice(0, -1)} pour l'instant.</p>
                  <Button size="sm" className="mt-4" asChild>
                    <Link href={`/objets/nouveau?perimetreId=${id}&type=${type}`}>
                      <Plus className="h-4 w-4 mr-2" />Créer
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((objet: any) => (
                    <Link key={objet.id} href={`/objets/${objet.id}`}>
                      <Card className="hover:shadow-md transition-shadow cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant={config.badge}>{config.label.slice(0, -1)}</Badge>
                                {objet.maturite && (
                                  <Badge variant={objet.maturite.toLowerCase() as any} className="text-xs">
                                    {maturiteLabels[objet.maturite]}
                                  </Badge>
                                )}
                                {objet.visibilite === "PRIVE" && <Badge variant="outline" className="text-xs">Privé</Badge>}
                              </div>
                              <h3 className="font-medium">{objet.titre}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{objet.contenu}</p>
                              {objet.intention && (
                                <p className="text-xs text-purple-700 mt-1 italic">
                                  Intention : {objet.intention}
                                </p>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground shrink-0">
                              {format(new Date(objet.createdAt), "d MMM yyyy", { locale: fr })}
                            </div>
                          </div>
                          {(objet.liensSource?.length > 0 || objet.liensCible?.length > 0) && (
                            <div className="mt-2 pt-2 border-t flex gap-2 text-xs text-muted-foreground">
                              <span>{(objet.liensSource?.length ?? 0) + (objet.liensCible?.length ?? 0)} lien{(objet.liensSource?.length ?? 0) + (objet.liensCible?.length ?? 0) !== 1 ? "s" : ""}</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </TabsContent>
          )
        })}

        <TabsContent value="membres">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-medium">Membres du périmètre</h3>
            <Dialog open={membreDialog} onOpenChange={setMembreDialog}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-2" />Inviter
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Inviter un membre</DialogTitle></DialogHeader>
                <form onSubmit={addMembre} className="space-y-4 mt-2">
                  <div className="space-y-2">
                    <Label>Email *</Label>
                    <Input required type="email" value={membreForm.email} onChange={e => setMembreForm(f => ({ ...f, email: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Rôle</Label>
                    <Select value={membreForm.role} onValueChange={v => setMembreForm(f => ({ ...f, role: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="COACH">Coach — accès complet, peut créer</SelectItem>
                        <SelectItem value="LECTEUR">Lecteur — lecture seule du partagé</SelectItem>
                        <SelectItem value="GARDIEN">Gardien — administration complète</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setMembreDialog(false)}>Annuler</Button>
                    <Button type="submit">Inviter</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          <div className="space-y-2">
            {perimetre.membres?.map((m: any) => (
              <div key={m.id} className="flex items-center justify-between p-3 border rounded-md">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{m.user?.name || m.user?.email}</p>
                    <p className="text-xs text-muted-foreground">{m.user?.email}</p>
                  </div>
                </div>
                <Badge variant={m.role === "GARDIEN" ? "destructive" : m.role === "COACH" ? "default" : "secondary"}>
                  {m.role}
                </Badge>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Sous-périmètres */}
      {perimetre.enfants?.length > 0 && (
        <div className="mt-8">
          <h3 className="font-medium mb-3">Sous-périmètres</h3>
          <div className="grid gap-2 md:grid-cols-2">
            {perimetre.enfants.map((enfant: any) => (
              <Link key={enfant.id} href={`/perimetres/${enfant.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-3 flex items-center justify-between">
                    <span className="font-medium text-sm">{enfant.nom}</span>
                    <Badge variant="secondary" className="text-xs">{enfant.statut}</Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Cas similaires (V3) */}
      {casSimilaires.length > 0 && (
        <div className="mt-8">
          <h3 className="font-medium mb-1">Contexte similaire dans la bibliothèque</h3>
          <p className="text-xs text-muted-foreground mb-3">
            Ces cas partagent des thèmes proches avec ce périmètre — lecture libre, sans recommandation.
          </p>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {casSimilaires.map((cas: any) => (
              <Link key={cas.id} href="/bibliotheque">
                <Card className="hover:shadow-sm transition-shadow bg-muted/30 border-dashed">
                  <CardContent className="p-4">
                    <p className="font-medium text-sm mb-1 line-clamp-2">{cas.titre}</p>
                    {(cas.secteur || cas.taille) && (
                      <p className="text-xs text-muted-foreground mb-2">
                        {cas.secteur}{cas.secteur && cas.taille ? " · " : ""}{cas.taille}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground line-clamp-2 italic">{cas.contexte}</p>
                    <p className="text-xs text-primary mt-2 font-medium">→ Voir dans la bibliothèque</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
