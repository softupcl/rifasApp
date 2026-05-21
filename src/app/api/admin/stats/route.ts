import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  try {
    const adminClient = createAdminClient()

    const [rifasRes, rifasActivasRes, listasRes, listasActivasRes, usuariosRes, comprasRes, numerosVendidosRes, numerosListaVendidosRes] = await Promise.all([
      adminClient.from('rifas').select('id', { count: 'exact' }),
      adminClient.from('rifas').select('id', { count: 'exact' }).eq('estado', 'activa'),
      adminClient.from('listas_rifas').select('id', { count: 'exact' }),
      adminClient.from('listas_rifas').select('id', { count: 'exact' }).eq('estado', 'activa'),
      adminClient.from('profiles').select('id', { count: 'exact' }),
      adminClient.from('compras').select('monto_total, created_at, estado_pago'),
      adminClient.from('numeros_rifa').select('id', { count: 'exact' }).eq('estado', 'pagado'),
      adminClient.from('numeros_lista').select('id', { count: 'exact' }).or('estado.eq.pagado,estado.eq.vendido_fisico'),
    ])

    if (rifasRes.error) throw rifasRes.error
    if (listasRes.error) throw listasRes.error

    const compras = comprasRes.data as Array<{monto_total: number; created_at: string; estado_pago: string}> | null

    const total_recaudado = compras
      ?.filter((c) => c.estado_pago === 'confirmado')
      .reduce((sum, c) => sum + (c.monto_total || 0), 0) || 0

    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    const compras_hoy = compras?.filter((c) => {
      const fecha = new Date(c.created_at)
      return fecha >= hoy && c.estado_pago === 'confirmado'
    }).length || 0

    return NextResponse.json({
      total_rifas: (rifasRes.data?.length || 0) + (listasRes.data?.length || 0),
      rifas_activas: (rifasActivasRes.data?.length || 0) + (listasActivasRes.data?.length || 0),
      total_recaudado,
      compras_hoy,
      numeros_vendidos: (numerosVendidosRes.data?.length || 0) + (numerosListaVendidosRes.data?.length || 0),
      usuarios_registrados: usuariosRes.data?.length || 0,
    })
  } catch (error) {
    console.error('[GET /api/admin/stats]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}