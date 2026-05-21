import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const colaboradorSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido'),
  telefono: z.string().optional(),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  notas: z.string().optional(),
  rifa_id: z.string().uuid().optional(),
  lista_id: z.string().uuid().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { searchParams } = new URL(request.url)
    const rifaId = searchParams.get('rifa_id')
    const listaId = searchParams.get('lista_id')

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    // Si se filtra por rifa/lista, obtener colaboradores vinculados
    if (rifaId || listaId) {
      let query = supabase
        .from('rifa_colaboradores')
        .select('*, colaboradores!rifa_colaboradores_colaborador_id_fkey(id, nombre, telefono)')

      if (rifaId) query = query.eq('rifa_id', rifaId)
      if (listaId) query = query.eq('lista_id', listaId)

      const { data, error } = await query

      if (error) throw error
      return NextResponse.json({ data })
    }

    // Sin filtro: todos los colaboradores
    let query = supabase
      .from('colaboradores')
      .select('*')
      .order('nombre', { ascending: true })

    if (profile?.role !== 'admin') {
      query = query.eq('organizador_id', user.id)
    }

    const { data, error } = await query

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[GET /api/colaboradores]', error)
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
    const parsed = colaboradorSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { rifa_id, lista_id, ...colabData } = parsed.data

    const insertData = {
      ...colabData,
      organizador_id: user.id,
      email: parsed.data.email || null,
    }

    const { data, error } = await supabase
      .from('colaboradores')
      .insert(insertData)
      .select()
      .single()

    if (error) throw error

    // Vincular a rifa/lista si se especificó
    if (rifa_id || lista_id) {
      const { error: vincError } = await supabase
        .from('rifa_colaboradores')
        .insert({
          rifa_id: rifa_id || null,
          lista_id: lista_id || null,
          colaborador_id: data.id,
        })

      if (vincError) {
        console.error('Error vinculando a rifa:', vincError)
      }
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/colaboradores]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
