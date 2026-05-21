'use client'

import { useState, useCallback } from 'react'
import type { AsignacionLista, ResumenColaborador } from '@/types/app'

export function useAsignaciones(listaId: string) {
  const [asignaciones, setAsignaciones] = useState<AsignacionLista[]>([])
  const [resumen, setResumen] = useState<ResumenColaborador[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchAsignaciones = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/listas/${listaId}/asignaciones`)
      if (!response.ok) throw new Error('Error al cargar asignaciones')
      const result = await response.json()
      setAsignaciones(result.data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando asignaciones')
    } finally {
      setIsLoading(false)
    }
  }, [listaId])

  const fetchResumen = useCallback(async () => {
    try {
      const response = await fetch(`/api/listas/${listaId}/resumen-colaboradores`)
      if (!response.ok) throw new Error('Error al cargar resumen')
      const result = await response.json()
      setResumen(result.data || [])
    } catch (err) {
      console.error('Error fetching resumen:', err)
    }
  }, [listaId])

  const createAsignacion = useCallback(async (data: {
    colaborador_id: string
    numero_serie_desde: number
    numero_serie_hasta: number
    notas?: string
  }) => {
    const response = await fetch(`/api/listas/${listaId}/asignaciones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error?.fieldErrors
        ? JSON.stringify(err.error.fieldErrors)
        : (err.error || 'Error creando asignación'))
    }
    const result = await response.json()
    setAsignaciones((prev) => [result.data, ...prev])
    await fetchResumen()
    return result.data
  }, [listaId, fetchResumen])

  const devolverAsignacion = useCallback(async (asigId: string) => {
    const response = await fetch(`/api/listas/${listaId}/asignaciones/${asigId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accion: 'devolver' }),
    })
    if (!response.ok) throw new Error('Error devolviendo asignación')
    await fetchAsignaciones()
    await fetchResumen()
  }, [listaId, fetchAsignaciones, fetchResumen])

  const reasignarAsignacion = useCallback(async (asigId: string, nuevoColaboradorId: string) => {
    const response = await fetch(`/api/listas/${listaId}/asignaciones/${asigId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accion: 'reasignar', nuevo_colaborador_id: nuevoColaboradorId }),
    })
    if (!response.ok) throw new Error('Error reasignando')
    await fetchAsignaciones()
    await fetchResumen()
  }, [listaId, fetchAsignaciones, fetchResumen])

  const registrarVenta = useCallback(async (data: {
    colaborador_id: string
    numeros: { numero_serie: number; numero_valor: number }[]
    comprador_nombre?: string
    comprador_phone?: string
    estado_pago: 'pagado' | 'pendiente_pago'
    metodo_pago?: string
    notas?: string
  }) => {
    const response = await fetch(`/api/listas/${listaId}/ventas-fisicas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error || 'Error registrando venta')
    }
    const result = await response.json()
    await fetchResumen()
    return result
  }, [listaId, fetchResumen])

  return {
    asignaciones,
    resumen,
    isLoading,
    error,
    fetchAsignaciones,
    fetchResumen,
    createAsignacion,
    devolverAsignacion,
    reasignarAsignacion,
    registrarVenta,
  }
}
