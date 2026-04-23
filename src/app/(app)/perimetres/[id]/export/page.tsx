"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Printer, ArrowLeft, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import Link from "next/link"

const maturiteLabel: Record<string, string> = {
  EMERGENT: "Émergent",
  STABILISE: "Stabilisé",
  REMIS_EN_QUESTION: "Remis en question",
}

const typeLabel: Record<string, string> = {
  TENSION: "Tension",
  HYPOTHESE: "Hypothèse",
  DECISION: "Décision",
  EXPERIMENTATION: "Expérimentation",
  APPRENTISSAGE: "Apprentissage",
}

export default function ExportPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/export/pdf?perimetreId=${id}`)
      .then(r => {
        if (!r.ok) throw new Error("Périmètre introuvable")
        return r.json()
      })
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center">
        <p className="text-destructive">{error ?? "Erreur de chargement"}</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>Retour</Button>
      </div>
    )
  }

  const decisions = data.objets?.filter((o: any) => o.type === "DECISION") ?? []
  const apprentissages = data.objets?.filter((o: any) => o.type === "APPRENTISSAGE") ?? []
  const tensions = data.objets?.filter((o: any) => o.type === "TENSION") ?? []
  const experimentations = data.objets?.filter((o: any) => o.type === "EXPERIMENTATION") ?? []
  const hypotheses = data.objets?.filter((o: any) => o.type === "HYPOTHESE") ?? []

  return (
    <>
      {/* Barre d'actions — masquée à l'impression */}
      <div className="print:hidden fixed top-0 left-0 right-0 z-10 bg-background border-b px-8 py-3 flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <span className="text-sm text-muted-foreground flex-1">
          Export narratif — {data.nom}
        </span>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4 mr-2" />
          Imprimer / Télécharger PDF
        </Button>
      </div>

      {/* Document narratif */}
      <div className="export-document pt-16 print:pt-0 max-w-4xl mx-auto px-8 py-12 print:px-16 print:py-12">

        {/* En-tête */}
        <header className="mb-12 pb-8 border-b print:border-b-2">
          <p className="text-sm text-muted-foreground uppercase tracking-widest mb-2">
            Mémoire organisationnelle
          </p>
          <h1 className="text-4xl font-bold mb-2">{data.nom}</h1>
          {data.organisation && (
            <p className="text-lg text-muted-foreground">{data.organisation.nom}</p>
          )}
          <p className="text-sm text-muted-foreground mt-3">
            Généré le {format(new Date(), "d MMMM yyyy", { locale: fr })}
            {data.statut && (
              <span className="ml-3">· Statut : {data.statut}</span>
            )}
          </p>
        </header>

        {/* Contexte de transformation */}
        {(data.contextInitial || data.enjeux || data.intentions || data.contraintes) && (
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-6 text-foreground">Contexte de la transformation</h2>
            {data.contextInitial && (
              <div className="mb-6">
                <h3 className="text-base font-semibold mb-2 text-muted-foreground uppercase tracking-wide text-xs">Contexte initial</h3>
                <p className="text-base leading-relaxed whitespace-pre-wrap">{data.contextInitial}</p>
              </div>
            )}
            {data.enjeux && (
              <div className="mb-6">
                <h3 className="text-base font-semibold mb-2 text-muted-foreground uppercase tracking-wide text-xs">Enjeux</h3>
                <p className="text-base leading-relaxed whitespace-pre-wrap">{data.enjeux}</p>
              </div>
            )}
            {data.intentions && (
              <div className="mb-6">
                <h3 className="text-base font-semibold mb-2 text-muted-foreground uppercase tracking-wide text-xs">Intentions</h3>
                <p className="text-base leading-relaxed whitespace-pre-wrap">{data.intentions}</p>
              </div>
            )}
            {data.contraintes && (
              <div className="mb-6">
                <h3 className="text-base font-semibold mb-2 text-muted-foreground uppercase tracking-wide text-xs">Contraintes</h3>
                <p className="text-base leading-relaxed whitespace-pre-wrap">{data.contraintes}</p>
              </div>
            )}
          </section>
        )}

        {/* Synthèses de période */}
        {data.syntheses?.length > 0 && (
          <section className="mb-12 print:break-before-page">
            <h2 className="text-2xl font-semibold mb-6">Synthèses de période</h2>
            {data.syntheses.map((s: any) => (
              <div key={s.id} className="mb-8 pb-8 border-b last:border-b-0">
                <h3 className="text-lg font-semibold mb-1">{s.titre}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {format(new Date(s.dateDebut), "d MMMM yyyy", { locale: fr })} →{" "}
                  {format(new Date(s.dateFin), "d MMMM yyyy", { locale: fr })}
                </p>
                <p className="text-base leading-relaxed whitespace-pre-wrap mb-3">{s.contenu}</p>
                {s.themes && (() => {
                  try {
                    const themes = JSON.parse(s.themes) as string[]
                    if (themes.length > 0) return (
                      <p className="text-sm text-muted-foreground">
                        Thèmes : {themes.map((t, i) => (
                          <span key={i}>#{t}{i < themes.length - 1 ? " · " : ""}</span>
                        ))}
                      </p>
                    )
                  } catch { return null }
                })()}
              </div>
            ))}
          </section>
        )}

        {/* Décisions structurantes */}
        {decisions.length > 0 && (
          <section className="mb-12 print:break-before-page">
            <h2 className="text-2xl font-semibold mb-6">Décisions structurantes ({decisions.length})</h2>
            {decisions.map((d: any, i: number) => (
              <div key={d.id} className="mb-8 pb-8 border-b last:border-b-0">
                <div className="flex items-start gap-4">
                  <span className="text-2xl font-bold text-muted-foreground/40 leading-none mt-1">{i + 1}</span>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-1">{d.titre}</h3>
                    <p className="text-xs text-muted-foreground mb-3">
                      {format(new Date(d.createdAt), "d MMMM yyyy", { locale: fr })}
                      {d.auteur?.name && ` · ${d.auteur.name}`}
                    </p>
                    <p className="text-base leading-relaxed whitespace-pre-wrap mb-4">{d.contenu}</p>
                    {d.intention && (
                      <div className="pl-4 border-l-2 border-purple-200 mb-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-purple-600 mb-1">Intention</p>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{d.intention}</p>
                      </div>
                    )}
                    {d.raisonEtre && (
                      <div className="pl-4 border-l-2 border-purple-200 mb-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-purple-600 mb-1">Raison d'être</p>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{d.raisonEtre}</p>
                      </div>
                    )}
                    {d.conditionsValidite && (
                      <div className="pl-4 border-l-2 border-gray-200">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Conditions de validité</p>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{d.conditionsValidite}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Apprentissages */}
        {apprentissages.length > 0 && (
          <section className="mb-12 print:break-before-page">
            <h2 className="text-2xl font-semibold mb-6">Apprentissages ({apprentissages.length})</h2>
            {apprentissages.map((a: any) => (
              <div key={a.id} className="mb-8 pb-8 border-b last:border-b-0">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold">{a.titre}</h3>
                  {a.maturite && (
                    <span className="text-xs border rounded-full px-2 py-0.5 text-muted-foreground">
                      {maturiteLabel[a.maturite] ?? a.maturite}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  {format(new Date(a.createdAt), "d MMMM yyyy", { locale: fr })}
                  {a.auteur?.name && ` · ${a.auteur.name}`}
                </p>
                <p className="text-base leading-relaxed whitespace-pre-wrap mb-4">{a.contenu}</p>
                {a.reformulations?.length > 0 && (
                  <details className="text-sm">
                    <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                      {a.reformulations.length} reformulation{a.reformulations.length > 1 ? "s" : ""}
                    </summary>
                    <div className="mt-3 space-y-3 pl-4 border-l-2 border-green-200">
                      {a.reformulations.map((r: any) => (
                        <div key={r.id}>
                          <p className="text-xs text-muted-foreground mb-1">
                            {format(new Date(r.createdAt), "d MMMM yyyy", { locale: fr })}
                            {r.raison && ` · ${r.raison}`}
                          </p>
                          <p className="whitespace-pre-wrap">{r.contenu}</p>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Tensions & Hypothèses */}
        {(tensions.length > 0 || hypotheses.length > 0) && (
          <section className="mb-12 print:break-before-page">
            {tensions.length > 0 && (
              <>
                <h2 className="text-2xl font-semibold mb-6">Tensions ({tensions.length})</h2>
                {tensions.map((t: any) => (
                  <div key={t.id} className="mb-6 pb-6 border-b last:border-b-0">
                    <h3 className="text-base font-semibold mb-1">{t.titre}</h3>
                    <p className="text-xs text-muted-foreground mb-2">
                      {format(new Date(t.createdAt), "d MMMM yyyy", { locale: fr })}
                    </p>
                    <p className="text-base leading-relaxed whitespace-pre-wrap">{t.contenu}</p>
                  </div>
                ))}
              </>
            )}
            {hypotheses.length > 0 && (
              <>
                <h2 className="text-2xl font-semibold mb-6 mt-8">Hypothèses ({hypotheses.length})</h2>
                {hypotheses.map((h: any) => (
                  <div key={h.id} className="mb-6 pb-6 border-b last:border-b-0">
                    <h3 className="text-base font-semibold mb-1">{h.titre}</h3>
                    <p className="text-xs text-muted-foreground mb-2">
                      {format(new Date(h.createdAt), "d MMMM yyyy", { locale: fr })}
                    </p>
                    <p className="text-base leading-relaxed whitespace-pre-wrap">{h.contenu}</p>
                  </div>
                ))}
              </>
            )}
          </section>
        )}

        {/* Expérimentations */}
        {experimentations.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-semibold mb-6">Expérimentations ({experimentations.length})</h2>
            {experimentations.map((e: any) => (
              <div key={e.id} className="mb-6 pb-6 border-b last:border-b-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-base font-semibold">{e.titre}</h3>
                  {e.statut && (
                    <span className="text-xs border rounded-full px-2 py-0.5 text-muted-foreground">{e.statut}</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  {format(new Date(e.createdAt), "d MMMM yyyy", { locale: fr })}
                </p>
                {e.hypotheseDepart && (
                  <p className="text-sm text-muted-foreground mb-2 italic">Hypothèse : {e.hypotheseDepart}</p>
                )}
                <p className="text-base leading-relaxed whitespace-pre-wrap">{e.contenu}</p>
                {e.resultats && (
                  <p className="text-sm mt-3 pl-4 border-l-2 border-amber-200 leading-relaxed whitespace-pre-wrap">
                    {e.resultats}
                  </p>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Pied de page */}
        <footer className="mt-16 pt-6 border-t text-xs text-muted-foreground print:fixed print:bottom-0 print:left-0 print:right-0 print:px-16 print:pb-8">
          <p>{data.nom} · {data.organisation?.nom ?? ""} · Document de mémoire organisationnelle</p>
        </footer>
      </div>

      <style jsx global>{`
        @media print {
          .print\\:hidden { display: none !important; }
          body { font-size: 11pt; }
          .export-document { max-width: 100%; padding: 0; }
          h1 { font-size: 24pt; }
          h2 { font-size: 16pt; page-break-after: avoid; }
          h3 { font-size: 13pt; page-break-after: avoid; }
          p { orphans: 3; widows: 3; }
          section { page-break-inside: avoid; }
        }
      `}</style>
    </>
  )
}
