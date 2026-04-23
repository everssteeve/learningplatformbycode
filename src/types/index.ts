export type Role = "COACH" | "LECTEUR" | "GARDIEN"
export type Visibilite = "PRIVE" | "PARTAGE" | "ORGANISATION"
export type TypeObjet = "TENSION" | "HYPOTHESE" | "DECISION" | "EXPERIMENTATION" | "APPRENTISSAGE"
export type Maturite = "EMERGENT" | "STABILISE" | "REMIS_EN_QUESTION"
export type NatureLien = "GENERE" | "VALIDE" | "CONTREDIT" | "APPROFONDIT" | "TRANSFORME"
export type StatutExperimentation = "EN_COURS" | "TERMINEE" | "ABANDONNEE"
export type StatutPerimetre = "ACTIF" | "ARCHIVE" | "CLOS"
export type TypeMetaPattern = "PATTERN_RECURRENT" | "ANGLE_MORT" | "FORCE"

export interface ObjetApprentissageWithRelations {
  id: string
  type: TypeObjet
  titre: string
  contenu: string
  visibilite: Visibilite
  perimetreId: string
  auteurId: string
  auteur: { id: string; name: string | null; email: string | null }
  intention?: string | null
  conditionsValidite?: string | null
  raisonEtre?: string | null
  maturite?: Maturite | null
  statut?: string | null
  hypotheseDepart?: string | null
  resultats?: string | null
  periodeDebut?: Date | null
  periodeFin?: Date | null
  liensSource: LienObjetWithRelations[]
  liensCible: LienObjetWithRelations[]
  reformulations: ReformulationWithDate[]
  createdAt: Date
  updatedAt: Date
}

export interface LienObjetWithRelations {
  id: string
  sourceId: string
  cibleId: string
  nature: NatureLien
  description?: string | null
  source?: Partial<ObjetApprentissageWithRelations>
  cible?: Partial<ObjetApprentissageWithRelations>
  createdAt: Date
}

export interface ReformulationWithDate {
  id: string
  objetId: string
  contenu: string
  raison?: string | null
  createdAt: Date
}
