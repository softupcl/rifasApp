import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createRifaSchema } from '@/lib/validations/rifa'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)

    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const estado = searchParams.get('estado') || 'activa'
    const offset = (page - 1) * limit

    let query = supabase
      .from('rifas')
      .select('*, profiles!rifas_organizador_id_fkey(full_name), numeros_rifa(estado)', { count: 'exact' })
      .eq('estado', estado)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    const { data, error, count } = await query

    if (error) throw error

    return NextResponse.json({
      data,
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    })
  } catch (error) {
    console.error('[GET /api/rifas]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const body = await request.json()
    const parsed = createRifaSchema.safeParse(body)

    if (!parsed.success) {
      console.error('Validation error:', parsed.error.flatten())
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { premios, ...rest } = parsed.data

    const insertData: Record<string, any> = {
      ...rest,
      organizador_id: user.id,
      estado: 'pendiente',
    }

    if (premios && Array.isArray(premios)) {
      insertData.premios = premios
    }

    console.log('Inserting rifa with data:', insertData)

    const { data, error } = await supabase
      .from('rifas')
      .insert(insertData)
      .select('*, profiles!rifas_organizador_id_fkey(full_name)')
      .single()

    if (error) {
      console.error('Supabase error inserting rifa:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    console.log('Rifa created successfully:', data)

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/rifas] Unhandled error:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}