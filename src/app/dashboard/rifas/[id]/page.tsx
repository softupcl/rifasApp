'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { PageLoader } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { useRifa } from '@/hooks/useRifa'
import { RifaForm } from '@/components/rifas/RifaForm'
import toast from 'react-hot-toast'
import { ArrowLeft } from 'lucide-react'
import type { CreateRifaInput, UpdateRifaInput } from '@/lib/validations/rifa'

function toDatetimeLocal(isoString: string | null | undefined): string {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset()
  const local = new Date(date.getTime() - offset * 60000)
  return local.toISOString().slice(0, 16)
}

export default function DashboardEditarRifaPage() {
  const params = useParams()
  const router = useRouter()
  const rifaId = params.id as string
  const { rifa, isLoading, updateRifa } = useRifa(rifaId)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (data: CreateRifaInput) => {
    setIsSubmitting(true)
    try {
      const updateData: UpdateRifaInput = {
        titulo: data.titulo,
        descripcion: data.descripcion,
        imagen_url: data.imagen_url,
        precio_numero: data.precio_numero,
        fecha_sorteo: data.fecha_sorteo
          ? new Date(data.fecha_sorteo).toISOString()
          : undefined,
        premios: data.premios,
        notas: data.notas,
      }
      await updateRifa(updateData)
      toast.success('Rifa actualizada correctamente')
      router.push('/dashboard/rifas')
    } catch (error) {
      console.error('Error actualizando rifa:', error)
      toast.error('Error al actualizar la rifa')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) return <PageLoader />

  if (!rifa) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Rifa no encontrada</h2>
          <p className="text-gray-500 mb-6">La rifa que buscas no existe o fue eliminada.</p>
          <Link href="/dashboard/rifas">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al panel
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 lg:mb-8">
        <Link
          href="/dashboard/rifas"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al panel de rifas
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Editar: {rifa.titulo}
        </h1>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <RifaForm
          initialData={{
            titulo: rifa.titulo,
            descripcion: rifa.descripcion || '',
            imagen_url: rifa.imagen_url || '',
            precio_numero: rifa.precio_numero,
            total_numeros: rifa.total_numeros,
            fecha_sorteo: toDatetimeLocal(rifa.fecha_sorteo),
            premios: Array.isArray(rifa.premios) ? rifa.premios.map((p: any) => ({ titulo: p.titulo || '' })) : [],
            notas: rifa.notas || '',
          }}
          onSubmit={handleSubmit}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  )
}
