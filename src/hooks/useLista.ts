'use client'

import { createClient } from '@/lib/supabase/client'
import type { ListaRifa, NumeroLista, DatosPdf } from '@/types/app'
import type { CreateListaInput } from '@/lib/validations/lista'
import { useState, useCallback, useMemo } from 'react'
import toast from 'react-hot-toast'

export function useLista(listaId?: string) {
  const [lista, setLista] = useState<ListaRifa | null>(null)
  const [numeros, setNumeros] = useState<NumeroLista[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const fetchLista = useCallback(async () => {
    if (!listaId) return

    setIsLoading(true)
    setError(null)

    try {
      const { data: listaData, error: listaError } = await supabase
        .from('listas_rifas')
        .select('*')
        .eq('id', listaId)
        .single()

      if (listaError) throw listaError

      const { data: numerosData, error: numerosError } = await supabase
        .from('numeros_lista')
        .select('*')
        .eq('lista_id', listaId)
        .order('numero_serie', { ascending: true })
        .order('numero_valor', { ascending: true })

      if (numerosError) throw numerosError

      setLista(listaData)
      setNumeros(numerosData || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando lista')
      toast.error('Error cargando lista')
    } finally {
      setIsLoading(false)
    }
  }, [listaId, supabase])

  const createLista = useCallback(async (input: CreateListaInput) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Debes iniciar sesión para crear una lista')

    const { data, error } = await supabase
      .from('listas_rifas')
      .insert({
        ...input,
        organizador_id: user.id,
        estado: 'pendiente',
      })
      .select()
      .single()

    if (error) throw error
    toast.success('Lista creada exitosamente')
    return data
  }, [supabase])

  const updateLista = useCallback(async (input: Partial<CreateListaInput> & { estado?: string }) => {
    if (!listaId) throw new Error('ID de lista requerido')

    const { data, error } = await supabase
      .from('listas_rifas')
      .update(input)
      .eq('id', listaId)
      .select()
      .single()

    if (error) throw error
    toast.success('Lista actualizada')
    return data
  }, [listaId, supabase])

  const updateEstado = useCallback(async (estado: 'borrador' | 'pendiente' | 'activa' | 'sorteada' | 'cancelada') => {
    const data = await updateLista({ estado })
    setLista(data)
    return data
  }, [updateLista])

  const updateDatosPdf = useCallback(async (datosPdf: DatosPdf) => {
    if (!listaId) throw new Error('ID de lista requerido')

    const { data, error } = await supabase
      .from('listas_rifas')
      .update({ datos_pdf: datosPdf })
      .eq('id', listaId)
      .select()
      .single()

    if (error) throw error
    setLista(data)
    toast.success('Datos del PDF actualizados')
    return data
  }, [listaId, supabase])

  const generarPdf = useCallback(async (): Promise<{ success: boolean; urls: string[]; total_listas: number }> => {
    if (!listaId) throw new Error('ID de lista requerido')

    try {
      const response = await fetch(`/api/listas/${listaId}/generar-pdf`, {
        method: 'POST',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error generando PDF')
      }

      const result = await response.json()
      toast.success('PDF generado exitosamente')
      return result
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error generando PDF')
      throw err
    }
  }, [listaId])

  const stats = useMemo(() => {
    const disponibles = numeros.filter((n) => n.estado === 'disponible').length
    const vendidos = numeros.filter((n) => n.estado === 'pagado').length

    return {
      disponibles,
      vendidos,
    }
  }, [numeros])

  return {
    lista,
    numeros,
    isLoading,
    error,
    fetchLista,
    createLista,
    updateLista,
    updateEstado,
    updateDatosPdf,
    generarPdf,
    stats,
  }
}