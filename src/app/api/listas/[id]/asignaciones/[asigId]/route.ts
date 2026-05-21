import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const updateAsignacionSchema = z.object({
  accion: z.enum(['devolver', 'reasignar']),
  nuevo_colaborador_id: z.string().uuid().optional(),
  notas: z.string().optional(),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; asigId: string }> }
) {
  try {
    const { id: listaId, asigId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = updateAsignacionSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    // Obtener la asignación actual
    const { data: asignacion } = await supabase
      .from('asignaciones_lista')
      .select('*, lista:listas_rifas!inner(estado)')
      .eq('id', asigId)
      .single()

    if (!asignacion) {
      return NextResponse.json({ error: 'Asignación no encontrada' }, { status: 404 })
    }

    if (parsed.data.accion === 'devolver') {
      // Marcar asignación como devuelta
      const { error } = await supabase
        .from('asignaciones_lista')
        .update({
          estado: 'devuelto',
          fecha_devolucion: new Date().toISOString(),
          devuelto_por: user.id,
          notas: parsed.data.notas || null,
        })
        .eq('id', asigId)

      if (error) throw error

      // Liberar números no vendidos (poner colaborador_id = null)
      if (asignacion.lista?.estado === 'activa') {
        const { error: updateError } = await supabase
          .from('numeros_lista')
          .update({ colaborador_id: null })
          .eq('lista_id', listaId)
          .eq('colaborador_id', asignacion.colaborador_id)
          .gte('numero_serie', asignacion.numero_serie_desde)
          .lte('numero_serie', asignacion.numero_serie_hasta)
          .eq('estado', 'disponible')

        if (updateError) {
          console.error('Error liberando numeros:', updateError)
        }
      }

      return NextResponse.json({ success: true, accion: 'devolver' })
    }

    if (parsed.data.accion === 'reasignar') {
      if (!parsed.data.nuevo_colaborador_id) {
        return NextResponse.json({ error: 'nuevo_colaborador_id es requerido para reasignar' }, { status: 400 })
      }

      // Marcar asignación actual como reasignada
      const { error: updateError } = await supabase
        .from('asignaciones_lista')
        .update({
          estado: 'reasignado',
          notas: parsed.data.notas || null,
        })
        .eq('id', asigId)

      if (updateError) throw updateError

      // Crear nueva asignación con el nuevo colaborador
      const { data: nueva, error } = await supabase
        .from('asignaciones_lista')
        .insert({
          lista_id: listaId,
          colaborador_id: parsed.data.nuevo_colaborador_id,
          numero_serie_desde: asignacion.numero_serie_desde,
          numero_serie_hasta: asignacion.numero_serie_hasta,
          notas: parsed.data.notas || null,
        })
        .select('*, colaboradores!asignaciones_lista_colaborador_id_fkey(nombre, telefono)')
        .single()

      if (error) throw error

      return NextResponse.json({ data: nueva, accion: 'reasignar' })
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 })
  } catch (error) {
    console.error('[PATCH /api/listas/[id]/asignaciones/[asigId]]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
