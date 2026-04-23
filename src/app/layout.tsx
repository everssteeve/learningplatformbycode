import type { Metadata } from "next"
import { Figtree, Bricolage_Grotesque } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/providers"

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
})

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Mémoire Organisationnelle",
  description: "Plateforme de mémoire et d'apprentissage organisationnel",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={`${figtree.variable} ${bricolage.variable}`}>
      <body className="font-body">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
