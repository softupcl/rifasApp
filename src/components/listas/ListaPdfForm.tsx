'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { datosPdfSchema, type DatosPdf } from '@/lib/validations/lista'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Minus, Plus, X } from 'lucide-react'
import toast from 'react-hot-toast'

interface ListaPdfFormProps {
  initialData?: DatosPdf
  onSave: (data: DatosPdf) => Promise<void>
  isLoading?: boolean
}

export function ListaPdfForm({ initialData, onSave, isLoading }: ListaPdfFormProps) {
  const [premios, setPremios] = useState<Array<{ titulo: string }>>(
    initialData?.premios || []
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<DatosPdf>({
    resolver: zodResolver(datosPdfSchema),
    defaultValues: {
      nombre_organizador: initialData?.nombre_organizador || '',
      telefono: initialData?.telefono || '',
      premios: initialData?.premios || [],
      datos_adicionales: initialData?.datos_adicionales || '',
    },
  })

  const addPremio = () => {
    if (premios.length >= 20) {
      toast.error('Máximo 20 premios')
      return
    }
    setPremios([...premios, { titulo: '' }])
  }

  const removePremio = (index: number) => {
    setPremios(premios.filter((_, i) => i !== index))
  }

  const updatePremio = (index: number, value: string) => {
    const updated = [...premios]
    updated[index] = { titulo: value }
    setPremios(updated)
  }

  const onSubmit = async (data: DatosPdf) => {
    const dataWithPremios = { ...data, premios }
    await onSave(dataWithPremios)
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Configurar PDF para venta física
      </h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Nombre del organizador"
            placeholder="Juan Pérez"
            error={errors.nombre_organizador?.message}
            {...register('nombre_organizador')}
          />

          <Input
            label="Teléfono de contacto"
            placeholder="+57 300 123 4567"
            error={errors.telefono?.message}
            {...register('telefono')}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-medium text-gray-700">
              Premios (máximo 20)
            </label>
            <button
              type="button"
              onClick={addPremio}
              className="inline-flex items-center gap-1 px-3 py-1 text-sm text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Agregar premio
            </button>
          </div>

          <div className="space-y-2">
            {premios.map((premio, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="text-sm text-gray-500 w-6">{index + 1}.</span>
                <Input
                  placeholder={`Premio ${index + 1}`}
                  value={premio.titulo}
                  onChange={(e) => updatePremio(index, e.target.value)}
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={() => removePremio(index)}
                  className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}

            {premios.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">
                No hay premios agregados. Haz clic en &quot;Agregar premio&quot; para añadir uno.
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Datos adicionales
          </label>
          <textarea
            {...register('datos_adicionales')}
            placeholder="Lugar y hora del sorteo, mensaje de agradecimiento, etc."
            rows={4}
            className="flex w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm ring-offset-background placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
          {errors.datos_adicionales && (
            <p className="mt-1 text-xs text-danger-500">
              {errors.datos_adicionales.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" isLoading={isLoading}>
          Guardar configuración del PDF
        </Button>
      </form>
    </Card>
  )
}