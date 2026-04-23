# Learning Platform

Plateforme d'apprentissage construite avec Next.js 14, Prisma, NextAuth et Tailwind CSS.

## Stack

- **Framework** : Next.js 14 (App Router)
- **Base de données** : Prisma ORM
- **Auth** : NextAuth.js
- **UI** : Tailwind CSS + Radix UI + shadcn
- **État** : Zustand + TanStack Query
- **Tests** : Jest + Testing Library + Playwright

## Démarrage

```bash
# Installer les dépendances
npm install

# Copier la configuration d'environnement
cp .env.example .env

# Initialiser la base de données
npm run db:push
npm run db:seed

# Lancer en développement
npm run dev
```

L'application sera disponible sur [http://localhost:3000](http://localhost:3000).

## Scripts

| Commande | Description |
|----------|-------------|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Démarrer le build de production |
| `npm run lint` | Lint du code |
| `npm run db:push` | Synchroniser le schéma Prisma |
| `npm run db:seed` | Seed de la base de données |
| `npm run db:studio` | Ouvrir Prisma Studio |
| `npm test` | Tests unitaires et d'intégration |
| `npm run test:e2e` | Tests end-to-end (Playwright) |
| `npm run test:all` | Tous les tests |

## Structure

```
src/               Code applicatif (app/, components/, lib/, ...)
prisma/            Schéma et migrations Prisma
playwright-report/ Rapports Playwright (ignoré)
```

## Développement

Projet développé selon les principes [AIAD](https://aiad.ovh) (Artificial Intelligence Agent Development) et SDD Mode (Spec Driven Development).
