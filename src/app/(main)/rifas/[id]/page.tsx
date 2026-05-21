'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useRifa } from '@/hooks/useRifa'
import { RifaGrid } from '@/components/rifas/RifaGrid'
import { RifaStats } from '@/components/rifas/RifaStats'
import { CompraModal } from '@/components/rifas/CompraModal'
import { SorteoModal } from '@/components/rifas/SorteoModal'
import { PageLoader } from '@/components/ui/Spinner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useAuth } from '@/hooks/useAuth'
import { useCartStore } from '@/store/cartStore'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function RifaDetallePage() {
  const params = useParams()
  const router = useRouter()
  const rifaId = params.id as string
  const { rifa, numeros, isLoading, stats, updateEstado } = useRifa(rifaId)
  const { user, isOrganizador } = useAuth()
  const { addNumero, removeNumero, getNumeros, clearRifa } = useCartStore()

  const [isCompraModalOpen, setIsCompraModalOpen] = useState(false)
  const [isSorteoModalOpen, setIsSorteoModalOpen] = useState(false)

  const selectedNumeros = getNumeros(rifaId)

  const isOwner = user?.id === rifa?.organizador_id

  const handleSelectNumero = (numero: number) => {
    if (selectedNumeros.includes(numero)) {
      removeNumero(rifaId, numero)
    } else {
      addNumero(rifaId, numero)
    }
  }

  const handleAprobarRifa = async () => {
    try {
      await updateEstado('activa')
      toast.success('Rifa aprobada y publicada')
    } catch (error) {
      toast.error('Error approving rifa')
    }
  }

  if (isLoading) return <PageLoader />

  if (!rifa) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Rifa no encontrada</h1>
          <p className="text-gray-500 mb-4">La rifa que buscas no existe o fue eliminada</p>
          <Link href="/rifas">
            <Button>Volver a rifas</Button>
          </Link>
        </div>
      </div>
    )
  }

  const estadoVariant = {
    borrador: 'secondary',
    pendiente: 'warning',
    activa: 'success',
    vendida: 'default',
    sorteada: 'gold',
    cancelada: 'danger',
  } as const

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/rifas" className="text-brand-500 hover:text-brand-600 flex items-center gap-1">
            ← Volver a rifas
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{rifa.titulo}</h1>
                  <Badge variant={estadoVariant[rifa.estado as keyof typeof estadoVariant]}>{rifa.estado}</Badge>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-brand-600">
                    {formatCurrency(rifa.precio_numero)}
                  </p>
                  <p className="text-sm text-gray-400">por número</p>
                </div>
              </div>

              {rifa.descripcion && (
                <p className="text-gray-600 mb-4">{rifa.descripcion}</p>
              )}

              {rifa.imagen_url && (
                <div className="mb-6 rounded-xl overflow-hidden">
                  <img
                    src={rifa.imagen_url}
                    alt={rifa.titulo}
                    className="w-full h-64 object-cover"
                  />
                </div>
              )}

              {((rifa as any).premios && Array.isArray((rifa as any).premios) && (rifa as any).premios.length > 0) ? (
                <div className="bg-accent-50 border border-accent-200 rounded-xl p-5 mb-6">
                  <h3 className="text-sm text-accent-600 font-bold mb-3 flex items-center gap-1.5">
                    <span>🎁</span> Premios de la Rifa
                  </h3>
                  <div className="space-y-2">
                    {((rifa as any).premios as { titulo: string }[]).map((premio, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-white/60 border border-accent-100 rounded-xl p-3">
                        <span className="flex-shrink-0 w-6 h-6 bg-accent-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {idx + 1}
                        </span>
                        <span className="text-gray-800 font-semibold text-sm sm:text-base">
                          {premio.titulo}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : rifa.premio ? (
                <div className="bg-accent-50 border border-accent-200 rounded-xl p-4 mb-6">
                  <p className="text-sm text-accent-600 font-medium mb-1">Premio</p>
                  <p className="text-xl font-bold text-accent-700">{rifa.premio}</p>
                </div>
              ) : null}
            </Card>

            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Selecciona tus números
              </h2>

              {rifa.estado === 'activa' || rifa.estado === 'vendida' ? (
                <>
                   <RifaGrid
                    numeros={numeros}
                    selectedNumeros={selectedNumeros}
                    onSelectNumero={handleSelectNumero}
                    disabled={false}
                  />

                  {!user && (
                    <div className="mt-6 bg-indigo-50/60 border border-indigo-100 rounded-2xl p-5 text-center shadow-sm">
                      <p className="text-indigo-950 font-bold mb-2 flex items-center justify-center gap-1.5 text-sm sm:text-base">
                        ✨ Compra rápida como invitado disponible
                      </p>
                      <p className="text-xs sm:text-sm text-indigo-700 mb-4 max-w-lg mx-auto leading-relaxed">
                        Puedes reservar números de forma inmediata ingresando tu correo electrónico en el siguiente paso. Si lo prefieres, inicia sesión para guardar tu historial.
                      </p>
                      <Link href="/login">
                        <Button size="sm" variant="secondary" className="px-5 font-semibold text-xs sm:text-sm">
                          Iniciar Sesión / Registrarse
                        </Button>
                      </Link>
                    </div>
                  )}

                  {selectedNumeros.length > 0 && (
                    <div className="mt-6 bg-brand-50 border border-brand-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="font-medium text-gray-900">
                            {selectedNumeros.length} número(s) seleccionado(s)
                          </p>
                          <p className="text-sm text-gray-500">
                            Total: {formatCurrency(selectedNumeros.length * rifa.precio_numero)}
                          </p>
                        </div>
                        <Button onClick={() => setIsCompraModalOpen(true)}>
                          Reservar
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedNumeros.map((num) => (
                          <span
                            key={num}
                            className="bg-brand-500 text-white px-3 py-1 rounded-full text-sm font-medium"
                          >
                            #{num}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  {rifa.estado === 'pendiente' && 'Esta rifa está pendiente de aprobación'}
                  {rifa.estado === 'sorteada' && 'Esta rifa ya fue sorteada'}
                  {rifa.estado === 'cancelada' && 'Esta rifa fue cancelada'}
                </div>
              )}
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Estadísticas</h3>
              <RifaStats
                totalNumeros={rifa.total_numeros}
                numerosDisponibles={stats.disponibles}
                numerosReservados={stats.reservados}
                numerosVendidos={stats.vendidos}
                precioPorNumero={rifa.precio_numero}
              />
            </Card>

            {rifa.fecha_sorteo && (
              <Card>
                <div className="text-center">
                  <p className="text-sm text-gray-500 mb-1">Fecha del sorteo</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatDate(rifa.fecha_sorteo)}
                  </p>
                </div>
              </Card>
            )}

            {isOwner && (
              <Card>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Acciones</h3>
                <div className="space-y-3">
                  {rifa.estado === 'pendiente' && (
                    <Button onClick={handleAprobarRifa} className="w-full">
                      Aprobar y publicar
                    </Button>
                  )}
                  {(rifa.estado === 'activa' || rifa.estado === 'vendida') && stats.vendidos > 0 && (
                    <Button
                      variant="secondary"
                      onClick={() => setIsSorteoModalOpen(true)}
                      className="w-full"
                    >
                      Realizar sorteo
                    </Button>
                  )}
                  <Link href={`/rifas/${rifaId}/editar`}>
                    <Button variant="outline" className="w-full">
                      Editar rifa
                    </Button>
                  </Link>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {isCompraModalOpen && (
        <CompraModal
          isOpen={isCompraModalOpen}
          onClose={() => setIsCompraModalOpen(false)}
          rifaId={rifaId}
          numeros={selectedNumeros}
          precioPorNumero={rifa.precio_numero}
          onCompraSuccess={() => clearRifa(rifaId)}
        />
      )}

      <SorteoModal
        isOpen={isSorteoModalOpen}
        onClose={() => setIsSorteoModalOpen(false)}
        rifaId={rifaId}
        numerosDisponibles={numeros.filter((n) => n.estado === 'pagado').map((n) => n.numero)}
      />
    </div>
  )
}