import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const ventaFisicaSchema = z.object({
  colaborador_id: z.string().uuid('Colaborador inválido'),
  numeros: z.array(z.object({
    numero_serie: z.number().int().min(1),
    numero_valor: z.number().int().min(1),
  })).min(1, 'Debe seleccionar al menos un número'),
  comprador_nombre: z.string().optional(),
  comprador_phone: z.string().optional(),
  estado_pago: z.enum(['pagado', 'pendiente_pago']),
  metodo_pago: z.string().optional(),
  notas: z.string().optional(),
})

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
    const parsed = ventaFisicaSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { colaborador_id, numeros, comprador_nombre, comprador_phone, estado_pago, metodo_pago, notas } = parsed.data

    // Verificar que la lista existe
    const { data: lista } = await supabase
      .from('listas_rifas')
      .select('id, precio_numero')
      .eq('id', listaId)
      .single()

    if (!lista) {
      return NextResponse.json({ error: 'Lista no encontrada' }, { status: 404 })
    }

    // Verificar que el colaborador tiene asignación activa en esta lista
    const { data: asignacion } = await supabase
      .from('asignaciones_lista')
      .select('id, numero_serie_desde, numero_serie_hasta')
      .eq('lista_id', listaId)
      .eq('colaborador_id', colaborador_id)
      .eq('estado', 'asignado')
      .maybeSingle()

    if (!asignacion) {
      return NextResponse.json({
        error: 'El colaborador no tiene talonarios asignados en esta lista'
      }, { status: 400 })
    }

    let vendidos = 0
    const errores: string[] = []

    const numerosPorLista = await supabase
      .from('listas_rifas')
      .select('numeros_por_lista')
      .eq('id', listaId)
      .single()
      .then(r => r.data?.numeros_por_lista || 0)

    // Procesar cada número
    for (const num of numeros) {
      // Verificar que el número está en el rango asignado
      if (num.numero_serie < asignacion.numero_serie_desde || num.numero_serie > asignacion.numero_serie_hasta) {
        errores.push(`Serie ${num.numero_serie} fuera del rango asignado (${asignacion.numero_serie_desde}-${asignacion.numero_serie_hasta})`)
        continue
      }

      // Validar numero_valor dentro del rango
      if (num.numero_valor < 1 || num.numero_valor > numerosPorLista) {
        errores.push(`Serie ${num.numero_serie} #${num.numero_valor} fuera de rango (1-${numerosPorLista})`)
        continue
      }
      const { data: numData } = await supabase
        .from('numeros_lista')
        .select('id, estado')
        .eq('lista_id', listaId)
        .eq('numero_serie', num.numero_serie)
        .eq('numero_valor', num.numero_valor)
        .single()

      if (!numData) {
        errores.push(`Serie ${num.numero_serie} #${num.numero_valor} no encontrado`)
        continue
      }

      if (numData.estado === 'pagado') {
        errores.push(`Serie ${num.numero_serie} #${num.numero_valor} ya está pagado`)
        continue
      }

      // Actualizar el número
      const { error: updateError } = await supabase
        .from('numeros_lista')
        .update({
          estado: estado_pago === 'pagado' ? 'pagado' : 'pendiente_pago',
          colaborador_id,
          comprador_nombre: comprador_nombre || null,
          comprador_phone: comprador_phone || null,
        })
        .eq('id', numData.id)

      if (updateError) {
        errores.push(`Error al vender serie ${num.numero_serie} #${num.numero_valor}: ${updateError.message}`)
      } else {
        vendidos++
      }
    }

    return NextResponse.json({
      success: true,
      vendidos,
      total: numeros.length,
      errores: errores.length > 0 ? errores : undefined,
    })
  } catch (error) {
    console.error('[POST /api/listas/[id]/ventas-fisicas]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
