'use client'

import { useEffect, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { NumeroRifa } from '@/types/app'

export function useNumeros(rifaId: string, onNumeroUpdate?: (numero: NumeroRifa) => void) {
  const supabase = createClient()
  const callbackRef = useRef(onNumeroUpdate)

  // Sincronizar el ref con el callback más reciente
  useEffect(() => {
    callbackRef.current = onNumeroUpdate
  }, [onNumeroUpdate])

  const fetchNumeros = useCallback(async () => {
    const { data, error } = await supabase
      .from('numeros_rifa')
      .select('*')
      .eq('rifa_id', rifaId)
      .order('numero', { ascending: true })

    if (error) throw error
    return data
  }, [rifaId, supabase])

  useEffect(() => {
    const channel = supabase
      .channel(`rifa-${rifaId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'numeros_rifa',
          filter: `rifa_id=eq.${rifaId}`,
        },
        (payload: any) => {
          if (callbackRef.current) {
            callbackRef.current(payload.new as NumeroRifa)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [rifaId, supabase])

  const reservarNumeros = useCallback(async (
    numeros: number[],
    compradorNombre: string,
    compradorEmail: string,
    compradorPhone?: string,
    metodoPago?: string
  ) => {
    const reservaData = {
      rifa_id: rifaId,
      numeros,
      comprador_nombre: compradorNombre,
      comprador_email: compradorEmail,
      comprador_phone: compradorPhone,
      metodo_pago: metodoPago,
    }

    const response = await fetch('/api/numeros', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reservaData),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Error reservando números')
    }

    return response.json()
  }, [rifaId])

  return {
    fetchNumeros,
    reservarNumeros,
  }
}