import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const body = await request.json()
    const { compra_id, comprobante_url } = body

    if (!compra_id) {
      return NextResponse.json({ error: 'compra_id requerido' }, { status: 400 })
    }

    const adminClient = createAdminClient()
    const { error } = await adminClient.rpc('confirmar_pago_compra' as any, {
      p_compra_id: compra_id,
      p_confirmado_por: user.id,
    } as any)

    if (error) throw error

    if (comprobante_url) {
      const { error: updateError } = await adminClient
        .from('compras')
        .update({ comprobante_url })
        .eq('id', compra_id)
      if (updateError) throw updateError
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[POST /api/pagos/confirmar]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}