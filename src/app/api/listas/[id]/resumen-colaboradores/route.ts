import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: listaId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Obtener todas las asignaciones activas
    const { data: asignaciones, error: asigError } = await supabase
      .from('asignaciones_lista')
      .select('*, colaboradores!asignaciones_lista_colaborador_id_fkey(id, nombre)')
      .eq('lista_id', listaId)
      .eq('estado', 'asignado')

    if (asigError) throw asigError

    if (!asignaciones || asignaciones.length === 0) {
      return NextResponse.json({ data: [] })
    }

    // Para cada colaborador, calcular el resumen
    const { data: listaInfo } = await supabase
      .from('listas_rifas')
      .select('numeros_por_lista')
      .eq('id', listaId)
      .single()

    const numerosPorLista = listaInfo?.numeros_por_lista || 0

    // Obtener todos los números con colaborador asignado en una sola query
    const { data: todosNumeros, error: numError } = await supabase
      .from('numeros_lista')
      .select('colaborador_id, estado')
      .eq('lista_id', listaId)
      .not('colaborador_id', 'is', null)

    if (numError) throw numError

    // Agregar por colaborador y estado
    const countsByColaborador = new Map<string, Record<string, number>>()
    for (const n of (todosNumeros || [])) {
      if (!countsByColaborador.has(n.colaborador_id!)) {
        countsByColaborador.set(n.colaborador_id!, {})
      }
      const m = countsByColaborador.get(n.colaborador_id!)!
      m[n.estado] = (m[n.estado] || 0) + 1
    }

    const resumen = asignaciones.map((asig: any) => {
      const colaboradorId = asig.colaborador_id
      const counts = countsByColaborador.get(colaboradorId) || {}
      const totalAsignados = (asig.numero_serie_hasta - asig.numero_serie_desde + 1) * numerosPorLista
      const totalPagados = counts['pagado'] || 0
      const totalPendientes = counts['pendiente_pago'] || 0
      const totalVendidosFisico = counts['vendido_fisico'] || 0

      return {
        colaborador_id: colaboradorId,
        colaborador_nombre: asig.colaboradores?.nombre || 'Desconocido',
        serie_desde: asig.numero_serie_desde,
        serie_hasta: asig.numero_serie_hasta,
        total_asignados: totalAsignados,
        total_vendidos: totalVendidosFisico + totalPagados,
        total_pagados: totalPagados,
        total_pendientes_pago: totalPendientes,
        total_disponibles: counts['disponible'] || 0,
      }
    })

    return NextResponse.json({ data: resumen })
  } catch (error) {
    console.error('[GET /api/listas/[id]/resumen-colaboradores]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
