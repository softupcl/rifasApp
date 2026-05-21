import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Rifas App - Crea y participa en rifas online',
  description: 'Plataforma moderna para crear y gestionar rifas y sorteos en línea. ¡Crea tu rifa ahora!',
  keywords: ['rifas', 'sorteos', 'lotería', 'beneficencia', 'premios'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#8B5CF6',
              color: '#fff',
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#fff',
              },
            },
          }}
        />
      </body>
    </html>
  )
}