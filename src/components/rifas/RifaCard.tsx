'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import type { Rifa } from '@/types/app'

interface RifaCardProps {
  rifa: Rifa
  showOrganizador?: boolean
}

export function RifaCard({ rifa, showOrganizador }: RifaCardProps) {
  const totalNumeros = rifa.total_numeros
  const precioNumero = rifa.precio_numero

  const soldCount = (rifa as any).numeros_rifa?.filter((n: any) => n.estado === 'pagado').length || 0
  const progressPercent = totalNumeros > 0 ? Math.round((soldCount / totalNumeros) * 100) : 0

  const estadoVariant = {
    borrador: 'secondary',
    pendiente: 'warning',
    activa: 'success',
    vendida: 'default',
    sorteada: 'gold',
    cancelada: 'danger',
  } as const

  const estadoLabel = {
    borrador: 'Borrador',
    pendiente: 'Pendiente',
    activa: 'Activa',
    vendida: 'Vendida',
    sorteada: 'Sorteada',
    cancelada: 'Cancelada',
  }

  return (
    <Link href={`/rifas/${rifa.id}`} className="block h-full outline-none focus:ring-2 focus:ring-brand-500 rounded-2xl">
      <Card className="h-full overflow-hidden hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-500 hover:-translate-y-1 cursor-pointer group bg-white border-gray-100 rounded-2xl">
        <div className="relative h-56 bg-gradient-to-br from-brand-100 to-accent-100 overflow-hidden">
          {rifa.imagen_url ? (
            <Image
              src={rifa.imagen_url}
              alt={rifa.titulo}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl group-hover:scale-110 transition-transform duration-700">🎰</span>
            </div>
          )}
          {/* Overlay to ensure badge readability and add a premium feel */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />
          
          <div className="absolute top-4 right-4 z-10">
            <Badge variant={estadoVariant[rifa.estado as keyof typeof estadoVariant]} className="shadow-lg backdrop-blur-md bg-white/90 border-none font-bold">
              {estadoLabel[rifa.estado as keyof typeof estadoLabel]}
            </Badge>
          </div>
        </div>

        <div className="p-6 flex flex-col justify-between" style={{ height: 'calc(100% - 14rem)' }}>
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-brand-600 transition-colors">
              {rifa.titulo}
            </h3>

            {rifa.descripcion && (
              <p className="text-sm text-slate-500 mb-4 line-clamp-2 leading-relaxed">
                {rifa.descripcion}
              </p>
            )}

            <div className="flex items-center justify-between mb-5 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="text-2xl font-black text-brand-600">
                {formatCurrency(precioNumero)}
                <span className="text-xs text-slate-400 font-medium ml-1 uppercase">/ número</span>
              </div>
              <div className="text-sm font-semibold text-slate-600 bg-white px-2 py-1 rounded-md shadow-sm">
                {totalNumeros.toLocaleString()} nums
              </div>
            </div>

            {/* Evolución de Ventas (Barra de progreso) */}
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Progreso</span>
                <span className="text-sm font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">{progressPercent}%</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-brand-500 via-brand-400 to-accent-500 rounded-full transition-all duration-1000 ease-out relative"
                  style={{ width: `${progressPercent}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 w-full h-full animate-pulse" />
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-2 font-medium">
                {soldCount} vendidos de {totalNumeros}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-auto">
            <div className="flex items-center justify-between text-sm">
              {rifa.fecha_sorteo && (
                <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                  <svg className="w-4 h-4 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {formatDate(rifa.fecha_sorteo)}
                </div>
              )}
              {showOrganizador && rifa.organizador_id && (
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-100 px-2 py-1 rounded-md">Organizador</span>
              )}
            </div>

            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs font-semibold px-2 py-1 rounded-full bg-purple-100 text-purple-700">Rifa única</span>
              <span className="text-xs font-semibold px-2 py-1 rounded-full bg-blue-100 text-blue-700">Digital</span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  )
}