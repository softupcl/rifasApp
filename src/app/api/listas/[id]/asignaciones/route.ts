import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const asignacionSchema = z.object({
  colaborador_id: z.string().uuid('Colaborador inválido'),
  numero_serie_desde: z.number().int().min(1, 'Número de serie debe ser >= 1'),
  numero_serie_hasta: z.number().int().min(1, 'Número de serie debe ser >= 1'),
  notas: z.string().optional(),
}).refine((data) => data.numero_serie_hasta >= data.numero_serie_desde, {
  message: 'El número de serie final debe ser mayor o igual al inicial',
  path: ['numero_serie_hasta'],
})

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

    const { data, error } = await supabase
      .from('asignaciones_lista')
      .select('*, colaboradores!asignaciones_lista_colaborador_id_fkey(nombre, telefono)')
      .eq('lista_id', listaId)
      .order('fecha_asignacion', { ascending: false })

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[GET /api/listas/[id]/asignaciones]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function POST(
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

    const body = await request.json()
    const parsed = asignacionSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { numero_serie_desde, numero_serie_hasta, colaborador_id } = parsed.data

    // Verificar que la lista existe
    const { data: lista } = await supabase
      .from('listas_rifas')
      .select('id, total_listas, organizador_id, estado')
      .eq('id', listaId)
      .single()

    if (!lista) {
      return NextResponse.json({ error: 'Lista no encontrada' }, { status: 404 })
    }

    // Validar que los números de serie están dentro del rango
    if (numero_serie_desde < 1 || numero_serie_hasta > lista.total_listas) {
      return NextResponse.json({
        error: `Los números de serie deben estar entre 1 y ${lista.total_listas}`
      }, { status: 400 })
    }

    // Verificar que no haya solapamiento con asignaciones activas existentes
    const { data: solapamientos } = await supabase
      .from('asignaciones_lista')
      .select('id, numero_serie_desde, numero_serie_hasta')
      .eq('lista_id', listaId)
      .eq('estado', 'asignado')

    // Verificar solapamiento: dos rangos [A,B] y [C,D] solapan si A<=D y C<=B
    const haySolapamiento = solapamientos?.some((a: any) => {
      return a.numero_serie_desde <= numero_serie_hasta && numero_serie_desde <= a.numero_serie_hasta
    })

    if (haySolapamiento) {
      return NextResponse.json({
        error: 'El rango de talonarios se solapa con una asignación existente'
      }, { status: 409 })
    }

    // Si la lista está activa, marcar los números con colaborador_id
    if (lista.estado === 'activa') {
      // Marcar números como del colaborador
      const { error: updateError } = await supabase
        .from('numeros_lista')
        .update({ colaborador_id })
        .eq('lista_id', listaId)
        .gte('numero_serie', numero_serie_desde)
        .lte('numero_serie', numero_serie_hasta)
        .eq('estado', 'disponible')

      if (updateError) {
        console.error('Error updating numeros_lista:', updateError)
      }
    }

    const { data, error } = await supabase
      .from('asignaciones_lista')
      .insert({
        lista_id: listaId,
        colaborador_id,
        numero_serie_desde,
        numero_serie_hasta,
        notas: parsed.data.notas || null,
      })
      .select('*, colaboradores!asignaciones_lista_colaborador_id_fkey(nombre, telefono)')
      .single()

    if (error) throw error

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/listas/[id]/asignaciones]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
