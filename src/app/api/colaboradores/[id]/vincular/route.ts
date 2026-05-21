import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const vincularSchema = z.object({
  rifa_id: z.string().uuid().optional(),
  lista_id: z.string().uuid().optional(),
  notas: z.string().optional(),
}).refine((d) => d.rifa_id || d.lista_id, {
  message: 'Debe especificar rifa_id o lista_id',
})

const desvincularSchema = z.object({
  rifa_id: z.string().uuid().optional(),
  lista_id: z.string().uuid().optional(),
}).refine((d) => d.rifa_id || d.lista_id, {
  message: 'Debe especificar rifa_id o lista_id',
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

    const body = await request.json()
    const parsed = vincularSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

    const { data, error } = await supabase
      .from('rifa_colaboradores')
      .insert({
        rifa_id: parsed.data.rifa_id || null,
        lista_id: parsed.data.lista_id || null,
        colaborador_id: id,
        notas: parsed.data.notas || null,
      })
      .select('*, colaboradores!rifa_colaboradores_colaborador_id_fkey(id, nombre)')
      .single()

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: 'El colaborador ya está vinculado a esta rifa' }, { status: 409 })
      }
      throw error
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/colaboradores/[id]/vincular]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

    const body = await request.json()
    const parsed = desvincularSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

    // Eliminar vínculo específico
    let query = supabase
      .from('rifa_colaboradores')
      .delete()
      .eq('colaborador_id', id)

    if (parsed.data.rifa_id) {
      query = query.eq('rifa_id', parsed.data.rifa_id)
    }
    if (parsed.data.lista_id) {
      query = query.eq('lista_id', parsed.data.lista_id)
    }

    const { error } = await query
    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/colaboradores/[id]/vincular]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
