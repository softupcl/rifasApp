import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const adminClient = createAdminClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const { data: rifa } = await supabase
      .from('rifas')
      .select('organizador_id, estado')
      .eq('id', id)
      .single()

    if (!rifa) {
      return NextResponse.json({ error: 'Rifa no encontrada' }, { status: 404 })
    }

    if (rifa.organizador_id !== user.id && profile?.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const { data: winnerNumero, error } = await adminClient.rpc('realizar_sorteo' as any, {
      p_rifa_id: id,
    } as any)

    if (error) throw error

    const { data: updatedRifa } = await supabase
      .from('rifas')
      .select('*, profiles!rifas_organizador_id_fkey(full_name)')
      .eq('id', id)
      .single()

    return NextResponse.json({
      data: updatedRifa,
      winner_numero: winnerNumero,
    })
  } catch (error) {
    console.error('[POST /api/rifas/[id]/sorteo]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}