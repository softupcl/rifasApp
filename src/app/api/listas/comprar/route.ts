import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const comprarListaSchema = z.object({
  lista_id: z.string().uuid(),
  numeros: z.array(z.object({
    numero_serie: z.number().int().min(1),
    numero_valor: z.number().int().min(1),
  })).min(1),
  comprador_nombre: z.string().min(2).max(100),
  comprador_email: z.string().email(),
  comprador_phone: z.string().max(20).optional(),
  metodo_pago: z.enum(['transferencia', 'efectivo', 'otro']),
})

export async function POST(request: NextRequest) {
  try {
    const admin = createAdminClient()
    const body = await request.json()
    const parsed = comprarListaSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { lista_id, numeros, comprador_nombre, comprador_email, comprador_phone, metodo_pago } = parsed.data

    // 1. Get lista details
    const { data: lista, error: listaError } = await admin
      .from('listas_rifas')
      .select('titulo, precio_numero, estado')
      .eq('id', lista_id)
      .single()

    if (listaError || !lista) {
      return NextResponse.json({ error: 'Lista no encontrada' }, { status: 404 })
    }

    if (lista.estado !== 'activa') {
      return NextResponse.json({ error: 'Esta lista no está activa para compras' }, { status: 400 })
    }

    // 2. Verify numbers are available
    const numerosSerie = Array.from(new Set(numeros.map(n => n.numero_serie)))
    const { data: dbNumeros, error: queryError } = await admin
      .from('numeros_lista')
      .select('id, numero_serie, numero_valor, estado')
      .eq('lista_id', lista_id)
      .in('numero_serie', numerosSerie)

    if (queryError) throw queryError

    const numMap = new Map<string, string>()
    for (const n of dbNumeros || []) {
      numMap.set(`${n.numero_serie}-${n.numero_valor}`, n.estado)
    }

    const unavailable: string[] = []
    const notFound: string[] = []
    for (const n of numeros) {
      const key = `${n.numero_serie}-${n.numero_valor}`
      const estado = numMap.get(key)
      if (estado === undefined) {
        notFound.push(`S${n.numero_serie} #${n.numero_valor}`)
      } else if (estado !== 'disponible') {
        unavailable.push(`S${n.numero_serie} #${n.numero_valor}`)
      }
    }

    if (notFound.length > 0) {
      return NextResponse.json(
        { error: `Números no encontrados: ${notFound.join(', ')}` },
        { status: 400 }
      )
    }

    if (unavailable.length > 0) {
      return NextResponse.json(
        { error: `Ya no disponibles: ${unavailable.join(', ')}` },
        { status: 400 }
      )
    }

    // 3. Calculate total
    const montoTotal = (lista.precio_numero || 0) * numeros.length

    // 4. Create purchase record
    const isImmediatePayment = metodo_pago === 'efectivo'

    const { data: compra, error: compraError } = await admin
      .from('compras')
      .insert({
        tipo: 'lista',
        lista_id,
        comprador_nombre,
        comprador_email,
        comprador_phone: comprador_phone || null,
        cantidad_numeros: numeros.length,
        monto_total: montoTotal,
        estado_pago: isImmediatePayment ? 'confirmado' : 'pendiente',
        metodo_pago,
        ...(isImmediatePayment && { confirmado_at: new Date().toISOString() }),
      })
      .select()
      .single()

    if (compraError) throw compraError

    // 5. Mark numbers
    const nuevoEstado = isImmediatePayment ? 'pagado' : 'reservado'

    for (const n of numeros) {
      const { error: updateError } = await admin
        .from('numeros_lista')
        .update({
          estado: nuevoEstado,
          comprador_nombre,
          comprador_email,
          comprador_phone: comprador_phone || null,
          compra_id: compra.id,
          ...(nuevoEstado === 'reservado' && { reservado_hasta: new Date(Date.now() + 15 * 60 * 1000).toISOString() }),
        })
        .eq('lista_id', lista_id)
        .eq('numero_serie', n.numero_serie)
        .eq('numero_valor', n.numero_valor)

      if (updateError) {
        console.error('Error updating numero_lista:', updateError)
      }
    }

    return NextResponse.json({
      success: true,
      compra_id: compra.id,
      numeros,
      monto_total: montoTotal,
    }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/listas/comprar]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
