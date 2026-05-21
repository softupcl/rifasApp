import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { uploadFile } from '@/lib/utils/storage'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const bucket = formData.get('bucket') as string
    const path = formData.get('path') as string | undefined

    if (!file) {
      return NextResponse.json({ error: 'Archivo requerido' }, { status: 400 })
    }

    if (!bucket) {
      return NextResponse.json({ error: 'Bucket requerido' }, { status: 400 })
    }

    const url = await uploadFile(bucket, file, path)

    return NextResponse.json({ url })
  } catch (error) {
    console.error('[POST /api/storage/upload]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}