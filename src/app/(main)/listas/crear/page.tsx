'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { useLista } from '@/hooks/useLista'
import { ListaForm } from '@/components/listas/ListaForm'
import toast from 'react-hot-toast'
import { ArrowLeft } from 'lucide-react'
import type { CreateListaInput } from '@/lib/validations/lista'

export default function CrearListaPage() {
  const router = useRouter()
  const { createLista } = useLista()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (data: CreateListaInput) => {
    setIsSubmitting(true)
    try {
      const lista = await createLista(data)
      toast.success('Lista creada exitosamente')
      router.push(`/listas/${lista.id}`)
    } catch (error) {
      console.error('Error creando lista:', error)
      toast.error('Error al crear la lista')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/listas"
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Crear Nueva Lista</h1>
          <p className="text-gray-500 mt-1">Configura una nueva lista de rifas</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <ListaForm
          onSubmit={handleSubmit}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  )
}