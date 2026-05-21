'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { StatsCard } from '@/components/admin/StatsCard'
import { useAdmin } from '@/hooks/useAdmin'
import { PageLoader } from '@/components/ui/Spinner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const { stats, isLoading, error, getRifasPendientes, getAllCompras, aprobarRifa, rechazarRifa, confirmarPago } = useAdmin()
  const [rifasPendientes, setRifasPendientes] = useState<any[]>([])
  const [comprasPendientes, setComprasPendientes] = useState<any[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pendientes, compras] = await Promise.all([
          getRifasPendientes(),
          getAllCompras()
        ])
        setRifasPendientes(pendientes || [])
        setComprasPendientes((compras || []).filter((c: any) => c.estado_pago === 'pendiente'))
      } catch (err) {
        console.error('Error fetching data:', err)
      } finally {
        setLoadingData(false)
      }
    }
    fetchData()
  }, [getRifasPendientes, getAllCompras])

  const handleAprobar = async (id: string) => {
    try {
      await aprobarRifa(id)
      setRifasPendientes(prev => prev.filter(r => r.id !== id))
      toast.success('Rifa aprobada')
    } catch (error) {
      toast.error('Error aprobando rifa')
    }
  }

  const handleRechazar = async (id: string) => {
    try {
      await rechazarRifa(id)
      setRifasPendientes(prev => prev.filter(r => r.id !== id))
      toast.success('Rifa rechazada')
    } catch (error) {
      toast.error('Error rechazando rifa')
    }
  }

  const handleConfirmarPago = async (id: string) => {
    try {
      await confirmarPago(id)
      setComprasPendientes(prev => prev.filter(c => c.id !== id))
      toast.success('Pago confirmado')
    } catch (error) {
      toast.error('Error confirmando pago')
    }
  }

  if (isLoading) return <PageLoader />

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 lg:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1 text-sm sm:text-base">Resumen de tu plataforma</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
        <StatsCard
          title="Rifas activas"
          value={stats?.rifas_activas || 0}
          icon="🎰"
        />
        <StatsCard
          title="Total recolectado"
          value={formatCurrency(stats?.total_recaudado || 0)}
          icon="💰"
        />
        <StatsCard
          title="Números vendidos"
          value={stats?.numeros_vendidos || 0}
          icon="🎟️"
        />
        <StatsCard
          title="Compras hoy"
          value={stats?.compras_hoy || 0}
          icon="📦"
        />
        <StatsCard
          title="Usuarios registrados"
          value={stats?.usuarios_registrados || 0}
          icon="👥"
        />
        <StatsCard
          title="Total rifas"
          value={stats?.total_rifas || 0}
          icon="📊"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Rifas Pendientes</h2>
              <p className="text-sm text-gray-500">{rifasPendientes.length} rifas por aprobar</p>
            </div>
            <Badge variant="warning">{rifasPendientes.length}</Badge>
          </div>

          {loadingData ? (
            <div className="p-6 text-center text-gray-500">Cargando...</div>
          ) : rifasPendientes.length === 0 ? (
            <div className="p-6 text-center text-gray-500">No hay rifas pendientes</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {rifasPendientes.slice(0, 5).map((rifa) => (
                <div key={rifa.id} className="p-4 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{rifa.titulo}</p>
                    <p className="text-sm text-gray-500">
                      {rifa.profiles?.full_name || 'Sin nombre'} · {formatDate(rifa.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => handleAprobar(rifa.id)}
                    >
                      Aprobar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRechazar(rifa.id)}
                    >
                      Rechazar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {rifasPendientes.length > 5 && (
            <div className="p-4 border-t border-gray-100 text-center">
              <Link href="/dashboard/rifas" className="text-sm text-brand-500 hover:text-brand-600">
                Ver todas las rifas →
              </Link>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Pagos Pendientes</h2>
              <p className="text-sm text-gray-500">{comprasPendientes.length} pagos por confirmar</p>
            </div>
            <Badge variant="warning">{comprasPendientes.length}</Badge>
          </div>

          {loadingData ? (
            <div className="p-6 text-center text-gray-500">Cargando...</div>
          ) : comprasPendientes.length === 0 ? (
            <div className="p-6 text-center text-gray-500">No hay pagos pendientes</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {comprasPendientes.slice(0, 5).map((compra) => (
                <div key={compra.id} className="p-4 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">
                      {compra.comprador_nombre}
                    </p>
                    <p className="text-sm text-gray-500">
                      {compra.rifas?.titulo || 'Rifa'} · {compra.cantidad_numeros} números · {formatCurrency(compra.monto_total)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => handleConfirmarPago(compra.id)}
                  >
                    Confirmar
                  </Button>
                </div>
              ))}
            </div>
          )}

          {comprasPendientes.length > 5 && (
            <div className="p-4 border-t border-gray-100 text-center">
              <Link href="/dashboard/pagos" className="text-sm text-brand-500 hover:text-brand-600">
                Ver todos los pagos →
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Bienvenido al Panel de Administración</h2>
        <p className="text-gray-500">
          Desde aquí puedes gestionar rifas, aprobar publicaciones, confirmar pagos y más.
        </p>
      </div>
    </div>
  )
}