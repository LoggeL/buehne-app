import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '🎭 Bühne - Dein Rollencoach',
  description: 'Entdecke deine Theaterrolle durch KI-gestützte Gespräche',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  )
}
