'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { AdminStats } from '@/types/api'

export function useAdmin() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const fetchStats = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/admin/stats')
      if (!response.ok) throw new Error('Error fetching stats')

      const data = await response.json()
      setStats(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando estadísticas')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  const getRifasPendientes = useCallback(async () => {
    const { data, error } = await supabase
      .from('rifas')
      .select('*, profiles!rifas_organizador_id_fkey(full_name)')
      .eq('estado', 'pendiente')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }, [supabase])

  const getAllRifas = useCallback(async () => {
    const { data, error } = await supabase
      .from('rifas')
      .select('*, profiles!rifas_organizador_id_fkey(full_name)')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }, [supabase])

  const getAllListas = useCallback(async () => {
    const { data, error } = await supabase
      .from('listas_rifas')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }, [supabase])

  const getAllUsuarios = useCallback(async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }, [supabase])

  const getAllCompras = useCallback(async () => {
    const { data, error } = await supabase
      .from('compras')
      .select('*, rifas!compras_rifa_id_fkey(titulo), listas_rifas!compras_lista_id_fkey(titulo), profiles!compras_comprador_id_fkey(full_name)')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }, [supabase])

  const aprobarRifa = useCallback(async (rifaId: string) => {
    const response = await fetch(`/api/admin/rifas/${rifaId}/approve`, {
      method: 'POST',
    })
    if (!response.ok) throw new Error('Error approving rifa')
    await fetchStats()
  }, [fetchStats])

  const rechazarRifa = useCallback(async (rifaId: string) => {
    const response = await fetch(`/api/admin/rifas/${rifaId}/reject`, {
      method: 'POST',
    })
    if (!response.ok) throw new Error('Error rejecting rifa')
  }, [])

  const confirmarPago = useCallback(async (compraId: string) => {
    const response = await fetch('/api/pagos/confirmar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ compra_id: compraId }),
    })
    if (!response.ok) throw new Error('Error confirming pago')
    await fetchStats()
  }, [fetchStats])

  const rechazarPago = useCallback(async (compraId: string) => {
    const response = await fetch(`/api/admin/compras/${compraId}/reject`, {
      method: 'POST',
    })
    if (!response.ok) throw new Error('Error rejecting pago')
  }, [])

  const updateUsuarioRol = useCallback(async (userId: string, role: 'admin' | 'organizador' | 'user') => {
    const response = await fetch('/api/admin/usuarios/update-role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, role }),
    })
    if (!response.ok) throw new Error('Error updating role')
  }, [])

  return {
    stats,
    isLoading,
    error,
    fetchStats,
    getRifasPendientes,
    getAllRifas,
    getAllListas,
    getAllUsuarios,
    getAllCompras,
    aprobarRifa,
    rechazarRifa,
    confirmarPago,
    rechazarPago,
    updateUsuarioRol,
  }
}