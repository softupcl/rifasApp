import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { comprarNumerosSchema } from '@/lib/validations/compra'
import { sendPurchaseVerificationOtp } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const admin = createAdminClient()
    const body = await request.json()
    const parsed = comprarNumerosSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { rifa_id, lista_id, numeros, comprador_nombre, comprador_email, comprador_phone, metodo_pago } = parsed.data

    if (!rifa_id && !lista_id) {
      return NextResponse.json({ error: 'rifa_id o lista_id requerido' }, { status: 400 })
    }

    // 1. Verify numbers are still available to prevent race conditions
    if (rifa_id) {
      const { data: dbNumeros, error: queryError } = await admin
        .from('numeros_rifa')
        .select('numero, estado')
        .eq('rifa_id', rifa_id)
        .in('numero', numeros)

      if (queryError) throw queryError

      const unavailable = dbNumeros?.filter(n => n.estado !== 'disponible') || []
      if (unavailable.length > 0) {
        return NextResponse.json(
          { error: `Los siguientes números ya no están disponibles: ${unavailable.map(n => `#${n.numero}`).join(', ')}` },
          { status: 400 }
        )
      }
    }

    // 2. Generate random 6-digit OTP code
    const codigo = Math.floor(100000 + Math.random() * 900000).toString()

    // 3. Save the verification record in DB with 15 minutes expiration
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString()

    const { data: verification, error: insertError } = await admin
      .from('compra_verificaciones')
      .insert({
        email: comprador_email,
        codigo,
        rifa_id: rifa_id || null,
        lista_id: lista_id || null,
        numeros,
        comprador_nombre,
        comprador_phone: comprador_phone || null,
        metodo_pago,
        expires_at: expiresAt,
      })
      .select()
      .single()

    if (insertError) {
      console.error('[OTP INSERT ERROR] Error guardando código OTP:', insertError)
      throw insertError
    }

    // 4. Send the verification code email via Resend
    try {
      await sendPurchaseVerificationOtp(comprador_email, comprador_nombre, codigo, numeros)
    } catch (mailError) {
      console.error('[EMAIL FAIL] Error de envío de correo Resend:', mailError)
      return NextResponse.json({ error: 'Error al enviar el correo de verificación' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      verification_id: verification.id,
    })
  } catch (error) {
    console.error('[POST /api/numeros/enviar-codigo]', error)
    return NextResponse.json({ error: 'Error interno en el servidor' }, { status: 500 })
  }
}
