'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Rifa, NumeroRifa } from '@/types/app'
import type { CreateRifaInput, UpdateRifaInput } from '@/lib/validations/rifa'
import toast from 'react-hot-toast'

export function useRifa(rifaId?: string) {
  const [rifa, setRifa] = useState<Rifa | null>(null)
  const [numeros, setNumeros] = useState<NumeroRifa[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const fetchRifa = useCallback(async () => {
    if (!rifaId) return

    setIsLoading(true)
    setError(null)

    try {
      const { data: rifaData, error: rifaError } = await supabase
        .from('rifas')
        .select('*')
        .eq('id', rifaId)
        .single()

      if (rifaError) throw rifaError

      const { data: numerosData, error: numerosError } = await supabase
        .from('numeros_rifa')
        .select('*')
        .eq('rifa_id', rifaId)
        .order('numero', { ascending: true })

      if (numerosError) throw numerosError

      setRifa(rifaData)
      setNumeros(numerosData || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando rifa')
      toast.error('Error cargando rifa')
    } finally {
      setIsLoading(false)
    }
  }, [rifaId, supabase])

  useEffect(() => {
    fetchRifa()
  }, [fetchRifa])

  const createRifa = useCallback(async (input: CreateRifaInput) => {
    const { data, error } = await supabase
      .from('rifas')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    toast.success('Rifa creada exitosamente')
    return data
  }, [supabase])

  const updateRifa = useCallback(async (input: UpdateRifaInput) => {
    if (!rifaId) throw new Error('ID de rifa requerido')

    const { data, error } = await supabase
      .from('rifas')
      .update(input)
      .eq('id', rifaId)
      .select()
      .single()

    if (error) throw error
    toast.success('Rifa actualizada')
    return data
  }, [rifaId, supabase])

  const deleteRifa = useCallback(async () => {
    if (!rifaId) throw new Error('ID de rifa requerido')

    const { error } = await supabase.from('rifas').delete().eq('id', rifaId)

    if (error) throw error
    toast.success('Rifa eliminada')
  }, [rifaId, supabase])

  type RifaEstado = 'borrador' | 'pendiente' | 'activa' | 'vendida' | 'sorteada' | 'cancelada'

  const updateEstado = useCallback(async (estado: RifaEstado) => {
    return updateRifa({ estado } as UpdateRifaInput)
  }, [updateRifa])

  const stats = useMemo(() => {
    const disponibles = numeros.filter((n) => n.estado === 'disponible').length
    const reservados = numeros.filter((n) => n.estado === 'reservado').length
    const vendidos = numeros.filter((n) => n.estado === 'pagado').length
    const progreso = rifa ? Math.round((vendidos / rifa.total_numeros) * 100) : 0

    return {
      disponibles,
      reservados,
      vendidos,
      progreso,
    }
  }, [numeros, rifa])

  return {
    rifa,
    numeros,
    isLoading,
    error,
    fetchRifa,
    createRifa,
    updateRifa,
    deleteRifa,
    updateEstado,
    stats,
  }
}