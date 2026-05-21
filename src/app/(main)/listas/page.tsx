'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ListaCard } from '@/components/listas/ListaCard'
import { PageLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAuth } from '@/hooks/useAuth'
import type { ListaRifa } from '@/types/app'

export default function ListasPage() {
  const [listas, setListas] = useState<ListaRifa[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { isAuthenticated } = useAuth()
  const supabase = createClient()

  useEffect(() => {
    const fetchListas = async () => {
      try {
        const { data } = await supabase
          .from('listas_rifas')
          .select('*, numeros_lista(estado)')
          .eq('estado', 'activa')
          .order('created_at', { ascending: false })

        setListas(data || [])
      } catch (error) {
        console.error('Error fetching listas:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchListas()
  }, [])

  if (isLoading) return <PageLoader />

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-accent-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-12 gap-4">
          <div className="text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              Listas de Rifas
            </h1>
            <p className="text-xl text-gray-500 max-w-2xl">
              Explora las listas de rifas activas y elige tus números
            </p>
          </div>
          {isAuthenticated && (
            <Link
              href="/listas/crear"
              className="inline-flex items-center px-6 py-3 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-colors shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Crear Lista
            </Link>
          )}
        </div>

        {listas.length === 0 ? (
          <EmptyState
            title="No hay listas activas"
            description="Vuelve pronto, estamos preparando nuevas listas para ti"
            action={
              <a
                href="/"
                className="inline-flex items-center px-6 py-3 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-colors"
              >
                Volver al inicio
              </a>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listas.map((lista) => (
              <ListaCard key={lista.id} lista={lista} showOrganizador />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
