'use client'

import { useState, useCallback } from 'react'
import type { Colaborador, RifaColaborador } from '@/types/app'

export function useColaboradores(rifaId?: string, listaId?: string) {
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([])
  const [vinculos, setVinculos] = useState<RifaColaborador[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchColaboradores = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      // Siempre cargar la lista completa de colaboradores
      const responseAll = await fetch('/api/colaboradores')
      if (responseAll.ok) {
        const result = await responseAll.json()
        setColaboradores(result.data || [])
      } else {
        throw new Error('Error al cargar colaboradores')
      }

      // Si hay filtro por rifa/lista, también cargar los vinculados
      if (rifaId || listaId) {
        const params = new URLSearchParams()
        if (rifaId) params.set('rifa_id', rifaId)
        if (listaId) params.set('lista_id', listaId)

        const response = await fetch(`/api/colaboradores?${params}`)
        if (!response.ok) throw new Error('Error al cargar vinculados')
        const result = await response.json()
        setVinculos(result.data || [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando colaboradores')
    } finally {
      setIsLoading(false)
    }
  }, [rifaId, listaId])

  const createColaborador = useCallback(async (data: {
    nombre: string
    telefono?: string
    email?: string
    notas?: string
    rifa_id?: string
    lista_id?: string
  }) => {
    const response = await fetch('/api/colaboradores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error || 'Error creando colaborador')
    }
    const result = await response.json()
    setColaboradores((prev) => [...prev, result.data])
    return result.data
  }, [])

  const updateColaborador = useCallback(async (id: string, data: {
    nombre?: string
    telefono?: string
    email?: string
    notas?: string
    activo?: boolean
  }) => {
    const response = await fetch(`/api/colaboradores/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error || 'Error actualizando colaborador')
    }
    const result = await response.json()
    setColaboradores((prev) => prev.map((c) => (c.id === id ? result.data : c)))
    return result.data
  }, [])

  const deleteColaborador = useCallback(async (id: string) => {
    const response = await fetch(`/api/colaboradores/${id}`, { method: 'DELETE' })
    if (!response.ok) throw new Error('Error eliminando colaborador')
    setColaboradores((prev) => prev.filter((c) => c.id !== id))
    setVinculos((prev) => prev.filter((v) => v.colaborador_id !== id))
  }, [])

  const vincular = useCallback(async (colaboradorId: string, data: {
    rifa_id?: string
    lista_id?: string
    notas?: string
  }) => {
    const response = await fetch(`/api/colaboradores/${colaboradorId}/vincular`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error || 'Error vinculando')
    }
    const result = await response.json()
    setVinculos((prev) => [...prev, result.data])
    return result.data
  }, [])

  const desvincular = useCallback(async (colaboradorId: string, data: {
    rifa_id?: string
    lista_id?: string
  }) => {
    const response = await fetch(`/api/colaboradores/${colaboradorId}/vincular`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!response.ok) throw new Error('Error desvinculando')
    setVinculos((prev) => prev.filter((v) => {
      if (data.rifa_id) return !(v.colaborador_id === colaboradorId && v.rifa_id === data.rifa_id)
      if (data.lista_id) return !(v.colaborador_id === colaboradorId && v.lista_id === data.lista_id)
      return true
    }))
  }, [])

  return {
    colaboradores,
    vinculos,
    isLoading,
    error,
    fetchColaboradores,
    createColaborador,
    updateColaborador,
    deleteColaborador,
    vincular,
    desvincular,
  }
}
