'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { PageLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import Link from 'next/link'
import type { Rifa } from '@/types/app'

export default function MisRifasPage() {
  const [rifas, setRifas] = useState<Rifa[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchRifas = async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        setIsLoading(false)
        return
      }

      const { data } = await supabase
        .from('rifas')
        .select('*')
        .eq('organizador_id', user.id)
        .order('created_at', { ascending: false })

      setRifas(data || [])
      setIsLoading(false)
    }

    fetchRifas()
  }, [supabase])

  if (isLoading) return <PageLoader />

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mis Rifas</h1>
            <p className="text-gray-500 mt-1">Gestiona tus rifas creadas</p>
          </div>
          <Link
            href="/rifas/crear"
            className="inline-flex items-center px-6 py-3 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-colors"
          >
            + Crear nueva rifa
          </Link>
        </div>

        {rifas.length === 0 ? (
          <EmptyState
            title="No has creado ninguna rifa"
            description="Crea tu primera rifa y empieza a vender números"
            action={
              <Link
                href="/rifas/crear"
                className="inline-flex items-center px-6 py-3 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-colors"
              >
                Crear rifa
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6">
            {rifas.map((rifa) => {
              const estadoVariant = {
                borrador: 'secondary',
                pendiente: 'warning',
                activa: 'success',
                vendida: 'default',
                sorteada: 'gold',
                cancelada: 'danger',
              } as const

              return (
                <Card key={rifa.id} className="overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-gray-900">{rifa.titulo}</h3>
                          <Badge variant={estadoVariant[rifa.estado as keyof typeof estadoVariant]}>
                            {rifa.estado}
                          </Badge>
                        </div>
                        <p className="text-gray-500 text-sm mb-4">
                          {rifa.total_numeros} números · {formatCurrency(rifa.precio_numero)} c/u
                        </p>
                        {rifa.fecha_sorteo && (
                          <p className="text-sm text-gray-400">
                            Sorteo: {formatDate(rifa.fecha_sorteo)}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Link
                          href={`/rifas/${rifa.id}`}
                          className="px-4 py-2 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                        >
                          Ver detalle
                        </Link>
                      </div>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}