'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { PageLoader } from '@/components/ui/Spinner'
import { useAdmin } from '@/hooks/useAdmin'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import toast from 'react-hot-toast'

export default function DashboardPagosPage() {
  const { getAllCompras, confirmarPago, rechazarPago } = useAdmin()
  const [compras, setCompras] = useState<any[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [actionInProgress, setActionInProgress] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setIsLoadingData(true)
    try {
      const data = await getAllCompras()
      setCompras(data || [])
    } catch (error) {
      console.error('Error cargando pagos:', error)
      toast.error('Error al cargar la lista de pagos')
    } finally {
      setIsLoadingData(false)
    }
  }, [getAllCompras])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleConfirmar = async (compraId: string) => {
    setActionInProgress(compraId)
    try {
      await confirmarPago(compraId)
      setCompras(prev =>
        prev.map(c => (c.id === compraId ? { ...c, estado_pago: 'confirmado' } : c))
      )
      toast.success('Pago confirmado exitosamente')
    } catch (error) {
      console.error('Error al confirmar pago:', error)
      toast.error('Error al confirmar el pago')
    } finally {
      setActionInProgress(null)
    }
  }

  const handleRechazar = async (compraId: string) => {
    setActionInProgress(compraId)
    try {
      await rechazarPago(compraId)
      setCompras(prev =>
        prev.map(c => (c.id === compraId ? { ...c, estado_pago: 'rechazado' } : c))
      )
      toast.success('Pago rechazado exitosamente')
    } catch (error) {
      console.error('Error al rechazar pago:', error)
      toast.error('Error al rechazar el pago')
    } finally {
      setActionInProgress(null)
    }
  }

  const getRaffleTitle = (compra: any) => {
    if (compra.rifas && compra.rifas.titulo) return compra.rifas.titulo
    if (compra.listas_rifas && compra.listas_rifas.titulo) return compra.listas_rifas.titulo
    return 'Rifa / Sorteo'
  }

  const getStatusBadge = (estado: string) => {
    switch (estado) {
      case 'confirmado':
        return <Badge variant="success">Confirmado</Badge>
      case 'pendiente':
        return <Badge variant="warning">Pendiente</Badge>
      case 'rechazado':
        return <Badge variant="danger">Rechazado</Badge>
      default:
        return <Badge variant="secondary">{estado}</Badge>
    }
  }

  if (isLoadingData) return <PageLoader />

  const hayPagos = compras.length > 0

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 lg:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestión de Pagos</h1>
        <p className="text-gray-500 mt-1 text-sm sm:text-base">Confirma o rechaza los pagos de los compradores</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Historial de pagos</h2>
        </div>

        {/* Vista Móvil y Tablets (< lg) - Tarjetas premium */}
        <div className="block lg:hidden">
          {!hayPagos ? (
            <div className="p-12 text-center text-gray-500">
              No se encontraron registros de pagos
            </div>
          ) : (
            <div className="flex flex-col gap-4 p-4 bg-gray-50/50">
              {compras.map((compra) => (
                <div key={compra.id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900 text-base truncate">{compra.comprador_nombre}</p>
                      <p className="text-xs text-gray-400 truncate">{compra.comprador_email}</p>
                      {compra.comprador_phone && (
                        <p className="text-xs text-gray-500 mt-0.5">{compra.comprador_phone}</p>
                      )}
                    </div>
                    <div>
                      {getStatusBadge(compra.estado_pago)}
                    </div>
                  </div>

                  <div className="border-t border-b border-gray-55 py-3 flex flex-col gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-medium">Sorteo:</span>
                      <span className="text-gray-800 font-semibold truncate max-w-[200px]">{getRaffleTitle(compra)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-medium">Números comprados:</span>
                      <span className="text-gray-800 font-bold bg-brand-50 text-brand-700 px-2 py-0.5 rounded text-xs">{compra.cantidad_numeros}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-medium">Monto Total:</span>
                      <span className="text-gray-900 font-extrabold text-brand-600">{formatCurrency(compra.monto_total)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-medium">Fecha:</span>
                      <span className="text-gray-500 text-xs">{formatDate(compra.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {compra.comprobante_url && (
                      <a
                        href={compra.comprobante_url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full text-center px-4 py-2 border-2 border-brand-100 text-brand-600 font-semibold rounded-xl hover:bg-brand-50 active:scale-[0.98] transition-all text-xs"
                      >
                        🔎 Ver comprobante de transferencia
                      </a>
                    )}
                    
                    {compra.estado_pago === 'pendiente' && (
                      <div className="flex gap-2 mt-1">
                        <Button
                          variant="success"
                          size="sm"
                          className="flex-1 rounded-xl active:scale-[0.98] text-xs font-semibold py-2.5 h-auto shadow-sm"
                          isLoading={actionInProgress === compra.id}
                          disabled={actionInProgress !== null}
                          onClick={() => handleConfirmar(compra.id)}
                        >
                          Confirmar
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="flex-1 rounded-xl active:scale-[0.98] text-xs font-semibold py-2.5 h-auto shadow-sm"
                          isLoading={actionInProgress === compra.id}
                          disabled={actionInProgress !== null}
                          onClick={() => handleRechazar(compra.id)}
                        >
                          Rechazar
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Vista Escritorio (>= lg) - Tabla premium */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Comprador
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rifas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Monto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {!hayPagos ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No se encontraron registros de pagos
                  </td>
                </tr>
              ) : (
                compras.map((compra) => (
                  <tr key={compra.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="min-w-[150px]">
                        <p className="font-semibold text-gray-900">{compra.comprador_nombre}</p>
                        <p className="text-xs text-gray-500">{compra.comprador_email}</p>
                        {compra.comprador_phone && (
                          <p className="text-xs text-gray-400 mt-0.5">{compra.comprador_phone}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-800">{getRaffleTitle(compra)}</p>
                        <p className="text-xs text-gray-500">{compra.cantidad_numeros} números</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-brand-600">{formatCurrency(compra.monto_total)}</span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(compra.estado_pago)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                      {formatDate(compra.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {compra.comprobante_url && (
                          <a
                            href={compra.comprobante_url}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 border border-brand-200 text-brand-600 rounded-lg text-xs font-semibold hover:bg-brand-50 transition-colors"
                          >
                            Ver comprobante
                          </a>
                        )}
                        
                        {compra.estado_pago === 'pendiente' && (
                          <div className="flex gap-2">
                            <Button
                              variant="success"
                              size="sm"
                              className="text-xs px-3 py-1.5 h-auto rounded-lg"
                              isLoading={actionInProgress === compra.id}
                              disabled={actionInProgress !== null}
                              onClick={() => handleConfirmar(compra.id)}
                            >
                              Confirmar
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              className="text-xs px-3 py-1.5 h-auto rounded-lg"
                              isLoading={actionInProgress === compra.id}
                              disabled={actionInProgress !== null}
                              onClick={() => handleRechazar(compra.id)}
                            >
                              Rechazar
                            </Button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}