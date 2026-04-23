import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding database...")

  // Questions guides
  const questions = [
    // Tension
    { typeObjet: "TENSION", question: "Qu'est-ce qui crée cette tension en ce moment ?", ordre: 1 },
    { typeObjet: "TENSION", question: "Entre quelles forces ou valeurs se joue cette tension ?", ordre: 2 },
    { typeObjet: "TENSION", question: "Que révèle cette tension sur le système ?", ordre: 3 },
    // Hypothèse
    { typeObjet: "HYPOTHESE", question: "Dans quelles conditions cette hypothèse serait-elle invalidée ?", ordre: 1 },
    { typeObjet: "HYPOTHESE", question: "Quelle expérimentation permettrait de tester cette hypothèse ?", ordre: 2 },
    { typeObjet: "HYPOTHESE", question: "Qui pourrait avoir un point de vue radicalement différent ?", ordre: 3 },
    // Décision
    { typeObjet: "DECISION", question: "Quelle était l'intention derrière cette décision ?", ordre: 1 },
    { typeObjet: "DECISION", question: "Dans quelles conditions cette décision resterait-elle valable ?", ordre: 2 },
    { typeObjet: "DECISION", question: "Quels signaux indiqueraient qu'il faut la réviser ?", ordre: 3 },
    // Expérimentation
    { typeObjet: "EXPERIMENTATION", question: "Qu'est-ce que cette expérimentation cherche à apprendre ?", ordre: 1 },
    { typeObjet: "EXPERIMENTATION", question: "Qu'est-ce qui vous surprendrait dans les résultats ?", ordre: 2 },
    { typeObjet: "EXPERIMENTATION", question: "Que se passera-t-il si les résultats contredisent l'hypothèse ?", ordre: 3 },
    // Apprentissage
    { typeObjet: "APPRENTISSAGE", question: "Cet apprentissage est-il encore valable dans le contexte actuel ?", ordre: 1 },
    { typeObjet: "APPRENTISSAGE", question: "À qui cet apprentissage serait-il le plus utile à transmettre ?", ordre: 2 },
    { typeObjet: "APPRENTISSAGE", question: "Qu'est-ce que cet apprentissage remet en question dans vos pratiques ?", ordre: 3 },
    // Général
    { typeObjet: "GENERAL", question: "Qu'est-ce qui vous a surpris dans ce parcours ?", ordre: 1 },
    { typeObjet: "GENERAL", question: "Qu'est-ce que l'organisation apprend sur sa manière d'apprendre ?", ordre: 2 },
  ]

  for (const q of questions) {
    await prisma.questionGuide.upsert({
      where: { id: q.typeObjet + "_" + q.ordre },
      update: {},
      create: { id: q.typeObjet + "_" + q.ordre, ...q },
    })
  }

  // Organisation démo
  const org = await prisma.organisation.upsert({
    where: { id: "org-demo" },
    update: {},
    create: {
      id: "org-demo",
      nom: "Organisation Démo",
      description: "Espace de démonstration AIAD Learning Platform",
      contexte: "Organisation pilote pour explorer la plateforme de mémoire organisationnelle.",
    },
  })

  console.log("✅ Seed terminé")
  console.log(`  📦 Organisation: ${org.nom}`)
  console.log(`  ❓ Questions guides: ${questions.length}`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
