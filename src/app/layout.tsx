import type { Metadata } from 'next'
import { cn } from '@/lib/utils'
import './globals.css'
import { Providers } from '@/components/providers'

export const metadata: Metadata = {
  title: 'ZapPorto Empregos - Portal de Empregos Local',
  description: 'Conectando talentos com oportunidades de trabalho em Porto Seguro, Bahia',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body 
        className={cn(
          "min-h-screen bg-background font-sans antialiased"
        )}
        suppressHydrationWarning
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}