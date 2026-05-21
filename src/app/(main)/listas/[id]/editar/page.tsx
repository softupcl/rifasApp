'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { PageLoader } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { useLista } from '@/hooks/useLista'
import { ListaForm } from '@/components/listas/ListaForm'
import toast from 'react-hot-toast'
import { ArrowLeft } from 'lucide-react'
import type { CreateListaInput } from '@/lib/validations/lista'

function toDatetimeLocal(isoString: string | null | undefined): string {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset()
  const local = new Date(date.getTime() - offset * 60000)
  return local.toISOString().slice(0, 16)
}

export default function EditarListaPage() {
  const params = useParams()
  const router = useRouter()
  const listaId = params.id as string
  const { lista, isLoading, fetchLista, updateLista } = useLista(listaId)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (listaId) {
      fetchLista()
    }
  }, [listaId, fetchLista])

  const handleSubmit = async (data: CreateListaInput) => {
    setIsSubmitting(true)
    try {
      await updateLista({
        ...data,
        fecha_sorteo: data.fecha_sorteo
          ? new Date(data.fecha_sorteo).toISOString()
          : undefined,
      })
      toast.success('Lista actualizada correctamente')
      router.push(`/listas/${listaId}`)
    } catch (error) {
      console.error('Error actualizando lista:', error)
      toast.error('Error al actualizar la lista')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) return <PageLoader />

  if (!lista) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Lista no encontrada</h2>
          <p className="text-gray-500 mb-6">La lista que buscas no existe o fue eliminada.</p>
          <Link href="/listas">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver a listas
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const initialData: Partial<CreateListaInput> = {
    titulo: lista.titulo,
    descripcion: lista.descripcion || '',
    imagen_url: lista.imagen_url || '',
    precio_numero: lista.precio_numero,
    numeros_por_lista: lista.numeros_por_lista,
    total_listas: lista.total_listas,
    fecha_sorteo: toDatetimeLocal(lista.fecha_sorteo),
    premio: lista.premio || '',
    modo_venta: lista.modo_venta as 'digital' | 'fisica' | 'ambos',
    datos_pdf: typeof lista.datos_pdf === 'object' ? lista.datos_pdf as any : {
      nombre_organizador: '',
      telefono: '',
      premios: [],
      datos_adicionales: '',
    },
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link
          href={`/listas/${listaId}`}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Editar Lista</h1>
          <p className="text-gray-500 mt-1">{lista.titulo}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <ListaForm
          initialData={initialData}
          onSubmit={handleSubmit}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  )
}