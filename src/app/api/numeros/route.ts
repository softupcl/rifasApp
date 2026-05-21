import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { comprarNumerosSchema } from '@/lib/validations/compra'
import { sendPurchaseConfirmation } from '@/lib/email'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)

    const rifaId = searchParams.get('rifa_id')
    const estado = searchParams.get('estado') || 'disponible'

    if (!rifaId) {
      return NextResponse.json({ error: 'rifa_id requerido' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('numeros_rifa')
      .select('*')
      .eq('rifa_id', rifaId)
      .eq('estado', estado)
      .order('numero', { ascending: true })

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[GET /api/numeros]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { verification_id, verification_code } = body

    if (!verification_id || !verification_code) {
      return NextResponse.json({ error: 'ID de verificación y código requeridos' }, { status: 400 })
    }

    const admin = createAdminClient()

    // 1. Fetch the verification record
    const { data: verification, error: fetchError } = await admin
      .from('compra_verificaciones')
      .select('*')
      .eq('id', verification_id)
      .maybeSingle()

    if (fetchError) {
      console.error('[POST /api/numeros] Error al buscar verificación:', fetchError)
      throw fetchError
    }

    if (!verification) {
      return NextResponse.json({ error: 'El código de verificación o la sesión de compra ha expirado o no existe.' }, { status: 400 })
    }

    // 2. Check expiration
    if (new Date(verification.expires_at) < new Date()) {
      // Clean up expired verification record
      await admin.from('compra_verificaciones').delete().eq('id', verification_id)
      return NextResponse.json({ error: 'El código de verificación ha expirado. Por favor, solicita uno nuevo.' }, { status: 400 })
    }

    // 3. Verify OTP code matches
    if (verification.codigo !== verification_code) {
      return NextResponse.json({ error: 'El código de verificación ingresado es incorrecto.' }, { status: 400 })
    }

    // 4. Verify numbers are still available (preventing race conditions)
    if (verification.rifa_id) {
      const { data: dbNumeros, error: queryError } = await admin
        .from('numeros_rifa')
        .select('numero, estado')
        .eq('rifa_id', verification.rifa_id)
        .in('numero', verification.numeros)

      if (queryError) throw queryError

      const unavailable = dbNumeros?.filter(n => n.estado !== 'disponible') || []
      if (unavailable.length > 0) {
        return NextResponse.json(
          { error: `Los siguientes números ya no están disponibles: ${unavailable.map(n => `#${n.numero}`).join(', ')}` },
          { status: 400 }
        )
      }
    }

    // 5. Get authenticated user if available
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const comprador_id = user?.id || null

    // 6. Fetch Rifa details and calculate total amount
    let rifaTitle = 'Rifa'
    let montoTotal = 0

    if (verification.rifa_id) {
      const { data: rifa, error: rifaError } = await admin
        .from('rifas')
        .select('titulo, precio_numero')
        .eq('id', verification.rifa_id)
        .single()

      if (rifaError) throw rifaError
      rifaTitle = rifa?.titulo || 'Rifa'
      montoTotal = (rifa?.precio_numero || 0) * verification.numeros.length
    }

    // 7. Insert the formal purchase into 'compras'
    const isImmediatePayment = ['efectivo', 'pasarela', 'mercadopago'].includes(verification.metodo_pago?.toLowerCase() || '')

    const compraData = {
      tipo: verification.rifa_id ? 'rifa' : 'lista',
      rifa_id: verification.rifa_id || null,
      lista_id: verification.lista_id || null,
      comprador_id,
      comprador_nombre: verification.comprador_nombre,
      comprador_email: verification.email,
      comprador_phone: verification.comprador_phone || null,
      cantidad_numeros: verification.numeros.length,
      monto_total: montoTotal,
      estado_pago: isImmediatePayment ? 'confirmado' : 'pendiente',
      metodo_pago: verification.metodo_pago,
      ...(isImmediatePayment && { confirmado_at: new Date().toISOString() })
    }

    const { data: compra, error: compraError } = await admin
      .from('compras')
      .insert(compraData)
      .select()
      .single()

    if (compraError) {
      console.error('[POST /api/numeros] Error al registrar la compra:', compraError)
      throw compraError
    }

    // 8. Call reservar_numeros database function
    if (verification.rifa_id) {
      const { error: reservaError } = await admin.rpc('reservar_numeros', {
        p_rifa_id: verification.rifa_id,
        p_numeros: verification.numeros,
        p_comprador_nombre: verification.comprador_nombre,
        p_comprador_email: verification.email,
        p_comprador_phone: verification.comprador_phone,
        p_compra_id: compra.id,
      })

      if (reservaError) {
        console.error('[POST /api/numeros] RPC reservar_numeros error:', reservaError)
        throw reservaError
      }

      // If payment is immediate, automatically mark numbers as paid
      if (isImmediatePayment) {
        const { error: updateError } = await admin
          .from('numeros_rifa')
          .update({ estado: 'pagado' })
          .eq('compra_id', compra.id)

        if (updateError) {
          console.error('[POST /api/numeros] Error marcando números como pagados:', updateError)
        }
      }
    }

    // 9. Send appropriate email notification based on payment status
    try {
      if (isImmediatePayment) {
        // Send directly the payment confirmed email
        const { sendPaymentConfirmation } = await import('@/lib/email')
        await sendPaymentConfirmation(
          verification.email,
          verification.comprador_nombre,
          verification.numeros,
          rifaTitle,
          montoTotal,
          verification.metodo_pago
        )
      } else {
        // Send the pending transfer instructions
        await sendPurchaseConfirmation(
          verification.email,
          verification.comprador_nombre,
          verification.numeros,
          montoTotal,
          rifaTitle,
          verification.metodo_pago
        )
      }
    } catch (mailError) {
      console.error('[POST /api/numeros] Error enviando correo:', mailError)
    }

    // 10. Clean up OTP validation record
    await admin.from('compra_verificaciones').delete().eq('id', verification_id)

    return NextResponse.json({
      success: true,
      compra_id: compra.id,
      numeros: verification.numeros,
      monto_total: montoTotal,
    })
  } catch (error) {
    console.error('[POST /api/numeros]', error)
    return NextResponse.json({ error: 'Error interno en el servidor' }, { status: 500 })
  }
}