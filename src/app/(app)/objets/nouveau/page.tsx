"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, HelpCircle } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const typeConfig = {
  TENSION: {
    label: "Tension",
    description: "Une friction, un inconfort, une contradiction perçue dans le système",
    color: "bg-red-50 border-red-200",
    badge: "tension" as const
  },
  HYPOTHESE: {
    label: "Hypothèse",
    description: "Une supposition à valider sur le fonctionnement du système",
    color: "bg-blue-50 border-blue-200",
    badge: "hypothese" as const
  },
  DECISION: {
    label: "Décision",
    description: "Un choix structurant pris à un moment donné, avec son intention",
    color: "bg-purple-50 border-purple-200",
    badge: "decision" as const
  },
  EXPERIMENTATION: {
    label: "Expérimentation",
    description: "Une tentative délibérée pour tester une hypothèse",
    color: "bg-amber-50 border-amber-200",
    badge: "experimentation" as const
  },
  APPRENTISSAGE: {
    label: "Apprentissage",
    description: "Ce que l'organisation a appris, avec son niveau de maturité",
    color: "bg-green-50 border-green-200",
    badge: "apprentissage" as const
  }
}

export default function NouvelObjetPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const perimetreId = searchParams.get("perimetreId") || ""
  const typeParam = searchParams.get("type") || ""

  const [form, setForm] = useState({
    type: typeParam || "APPRENTISSAGE",
    titre: "",
    contenu: "",
    visibilite: "PARTAGE",
    perimetreId,
    // Décision
    intention: "",
    conditionsValidite: "",
    raisonEtre: "",
    // Apprentissage
    maturite: "EMERGENT",
    // Expérimentation
    statut: "EN_COURS",
    hypotheseDepart: "",
    resultats: "",
    // Période
    periodeDebut: "",
    periodeFin: ""
  })
  const [perimetres, setPerimetres] = useState<any[]>([])
  const [questions, setQuestions] = useState<any[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch("/api/perimetres").then(r => r.json()).then(setPerimetres)
  }, [])

  useEffect(() => {
    if (form.type) {
      fetch(`/api/questions-guides?typeObjet=${form.type}`)
        .then(r => r.json())
        .then(setQuestions)
    }
  }, [form.type])

  const set = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.perimetreId) { alert("Sélectionnez un périmètre"); return }
    setSaving(true)
    const res = await fetch("/api/objets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    })
    if (res.ok) {
      const obj = await res.json()
      router.push(`/objets/${obj.id}`)
    }
    setSaving(false)
  }

  const config = typeConfig[form.type as keyof typeof typeConfig]

  return (
    <TooltipProvider>
      <div className="p-8 max-w-3xl mx-auto">
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />Retour
        </Button>

        <h1 className="text-3xl font-bold tracking-tight mb-2">Nouvel objet d'apprentissage</h1>
        <p className="text-muted-foreground mb-8">Documentez une tension, une décision, un apprentissage...</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Type */}
          <Card>
            <CardHeader><CardTitle className="text-base">Type d'objet</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-2">
                {Object.entries(typeConfig).map(([type, cfg]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => set("type", type)}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      form.type === type ? cfg.color + " border-current ring-2 ring-offset-1" : "border-border hover:border-muted-foreground"
                    }`}
                  >
                    <Badge variant={cfg.badge} className="mb-2 text-xs">{cfg.label}</Badge>
                    <p className="text-xs text-muted-foreground line-clamp-3">{cfg.description}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Périmètre */}
          <div className="space-y-2">
            <Label>Périmètre *</Label>
            <Select value={form.perimetreId} onValueChange={v => set("perimetreId", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un périmètre..." />
              </SelectTrigger>
              <SelectContent>
                {perimetres.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.nom} — {p.organisation?.nom}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Champs communs */}
          <div className="space-y-2">
            <Label>Titre *</Label>
            <Input required value={form.titre} onChange={e => set("titre", e.target.value)} placeholder={`Titre de la ${config?.label?.toLowerCase() || "objet"}...`} />
          </div>

          <div className="space-y-2">
            <Label>
              {form.type === "TENSION" ? "Description de la tension" :
               form.type === "HYPOTHESE" ? "Formulation de l'hypothèse" :
               form.type === "DECISION" ? "Description de la décision" :
               form.type === "EXPERIMENTATION" ? "Description de l'expérimentation" :
               "Contenu de l'apprentissage"} *
            </Label>
            <Textarea required rows={5} value={form.contenu} onChange={e => set("contenu", e.target.value)} placeholder="Décrivez en détail..." />
          </div>

          {/* Champs spécifiques — Décision */}
          {form.type === "DECISION" && (
            <Card className="bg-purple-50 border-purple-200">
              <CardHeader><CardTitle className="text-base text-purple-900">Champs spécifiques — Décision</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-purple-900">Intention</Label>
                    <Tooltip>
                      <TooltipTrigger><HelpCircle className="h-3.5 w-3.5 text-muted-foreground" /></TooltipTrigger>
                      <TooltipContent>Pourquoi cette décision a-t-elle été prise ? Quel résultat cherchait-on ?</TooltipContent>
                    </Tooltip>
                  </div>
                  <Textarea rows={2} value={form.intention} onChange={e => set("intention", e.target.value)} placeholder="Ce que cette décision cherchait à accomplir..." />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-purple-900">Raison d'être</Label>
                  </div>
                  <Textarea rows={2} value={form.raisonEtre} onChange={e => set("raisonEtre", e.target.value)} placeholder="Contexte qui a rendu cette décision nécessaire..." />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-purple-900">Conditions de validité</Label>
                    <Tooltip>
                      <TooltipTrigger><HelpCircle className="h-3.5 w-3.5 text-muted-foreground" /></TooltipTrigger>
                      <TooltipContent>Valable tant que... Dans quelles conditions cette décision reste-t-elle pertinente ?</TooltipContent>
                    </Tooltip>
                  </div>
                  <Textarea rows={2} value={form.conditionsValidite} onChange={e => set("conditionsValidite", e.target.value)} placeholder="Valable tant que... / Dans les conditions où..." />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Champs spécifiques — Apprentissage */}
          {form.type === "APPRENTISSAGE" && (
            <Card className="bg-green-50 border-green-200">
              <CardHeader><CardTitle className="text-base text-green-900">Niveau de maturité</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: "EMERGENT", label: "Émergent", desc: "Intuition, observation initiale" },
                    { value: "STABILISE", label: "Stabilisé", desc: "Confirmé par l'expérience" },
                    { value: "REMIS_EN_QUESTION", label: "Remis en question", desc: "De nouveaux éléments le contestent" }
                  ].map(m => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => set("maturite", m.value)}
                      className={`p-3 rounded-lg border-2 text-left transition-all ${
                        form.maturite === m.value ? "border-green-600 bg-white" : "border-transparent hover:border-green-300"
                      }`}
                    >
                      <p className="font-medium text-sm text-green-900">{m.label}</p>
                      <p className="text-xs text-muted-foreground mt-1">{m.desc}</p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Champs spécifiques — Expérimentation */}
          {form.type === "EXPERIMENTATION" && (
            <Card className="bg-amber-50 border-amber-200">
              <CardHeader><CardTitle className="text-base text-amber-900">Champs spécifiques — Expérimentation</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-amber-900">Hypothèse de départ</Label>
                  <Textarea rows={2} value={form.hypotheseDepart} onChange={e => set("hypotheseDepart", e.target.value)} placeholder="L'hypothèse que cette expérimentation vise à tester..." />
                </div>
                <div className="space-y-2">
                  <Label className="text-amber-900">Résultats observés</Label>
                  <Textarea rows={2} value={form.resultats} onChange={e => set("resultats", e.target.value)} placeholder="Ce qui a été observé..." />
                </div>
                <div className="space-y-2">
                  <Label className="text-amber-900">Statut</Label>
                  <Select value={form.statut} onValueChange={v => set("statut", v)}>
                    <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EN_COURS">En cours</SelectItem>
                      <SelectItem value="TERMINEE">Terminée</SelectItem>
                      <SelectItem value="ABANDONNEE">Abandonnée</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Visibilité */}
          <div className="space-y-2">
            <Label>Visibilité</Label>
            <Select value={form.visibilite} onValueChange={v => set("visibilite", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="PRIVE">Privé — visible seulement par moi</SelectItem>
                <SelectItem value="PARTAGE">Partagé — visible par les membres du périmètre</SelectItem>
                <SelectItem value="ORGANISATION">Organisation — visible par tous</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Questions guides contextuelles */}
          {questions.length > 0 && (
            <Card className="border-dashed">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                  <HelpCircle className="h-4 w-4" />
                  Questions-guides (pour t'aider à formuler)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {questions.map(q => (
                    <li key={q.id} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-primary mt-0.5">→</span>
                      <span>{q.question}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>Annuler</Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Enregistrement..." : "Créer l'objet"}
            </Button>
          </div>
        </form>
      </div>
    </TooltipProvider>
  )
}
