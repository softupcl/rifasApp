'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createListaSchema, type CreateListaInput } from '@/lib/validations/lista'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { FileUpload } from '@/components/ui/FileUpload'
import { useUpload } from '@/hooks/useUpload'
import toast from 'react-hot-toast'
import { Plus, Minus, ChevronLeft, ChevronRight, Trophy, Image as ImageIcon } from 'lucide-react'

interface PremioItem {
  titulo: string
}

interface ListaFormProps {
  initialData?: Partial<CreateListaInput>
  onSubmit: (data: CreateListaInput) => Promise<void>
  isLoading?: boolean
}

export function ListaForm({ initialData, onSubmit, isLoading }: ListaFormProps) {
  const [step, setStep] = useState(1)
  const [imagenUrl, setImagenUrl] = useState(initialData?.imagen_url || '')
  const { uploadRifaImage, isUploading } = useUpload()

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    trigger,
    getValues,
    control,
  } = useForm<CreateListaInput>({
    resolver: zodResolver(createListaSchema),
    defaultValues: {
      ...initialData,
      modo_venta: initialData?.modo_venta || 'digital',
      datos_pdf: initialData?.datos_pdf || {
        nombre_organizador: '',
        telefono: '',
        premios: [{ titulo: '' }],
        datos_adicionales: '',
      },
    },
  })

  const modoVenta = watch('modo_venta')

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'datos_pdf.premios',
  })

  useEffect(() => {
    if (initialData?.datos_pdf?.premios?.length) {
      replace(initialData.datos_pdf.premios)
    }
  }, [initialData?.datos_pdf?.premios, replace])

  const handleFileSelect = async (file: File) => {
    try {
      const url = await uploadRifaImage(file)
      setImagenUrl(url)
      setValue('imagen_url', url)
    } catch (error) {
      toast.error('Error subiendo imagen')
    }
  }

  const handleRemoveImage = () => {
    setImagenUrl('')
    setValue('imagen_url', '')
  }

  const addPremio = () => {
    if (fields.length >= 20) {
      toast.error('Máximo 20 premios')
      return
    }
    append({ titulo: '' })
  }

  const removePremio = (index: number) => {
    if (fields.length <= 1) {
      toast.error('Debe haber al menos un premio')
      return
    }
    remove(index)
  }

  const nextStep = async () => {
    if (step === 1) {
      const fieldsToValidate = ['titulo', 'precio_numero', 'numeros_por_lista', 'total_listas'] as const
      const isValid = await trigger(fieldsToValidate)
      if (!isValid) return
    }
    setStep(step + 1)
  }

  const prevStep = () => {
    setStep(step - 1)
  }

  const onFormSubmit = async (data: CreateListaInput) => {
    try {
      const filteredPremios = (data.datos_pdf?.premios || []).filter((p: PremioItem) => p.titulo.trim() !== '')
      const dataToSubmit = {
        ...data,
        datos_pdf: {
          ...data.datos_pdf,
          premios: filteredPremios.length > 0 ? filteredPremios : [],
        },
      }
      await onSubmit(dataToSubmit)
    } catch (err) {
      console.error('Error in onFormSubmit:', err)
      toast.error('Error al enviar el formulario')
    }
  }

  const onInvalid = (errors: any) => {
    console.log('Form validation failed:', errors)
    toast.error('Por favor completa los campos requeridos')
  }

  return (
    <div className="flex flex-col min-h-[500px]">
      <div className="flex items-center justify-center gap-4 mb-8">
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${step === 1 ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
          <ImageIcon className="w-4 h-4" />
          <span className="font-medium">Datos</span>
        </div>
        <div className={`w-8 h-0.5 ${step >= 2 ? 'bg-brand-500' : 'bg-gray-200'}`} />
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${step === 2 ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
          <Trophy className="w-4 h-4" />
          <span className="font-medium">Premios</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onFormSubmit, onInvalid)} className="flex-1 flex flex-col">
        {step === 1 && (
          <div className="space-y-6 flex-1">
            <Input
              label="Título de la lista"
              placeholder="Rifasolidaridad 2024"
              error={errors.titulo?.message}
              {...register('titulo')}
            />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Descripción
              </label>
              <textarea
                {...register('descripcion')}
                placeholder="Describe tu lista de rifas..."
                rows={4}
                className="flex w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm ring-offset-background placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.descripcion && (
                <p className="mt-1 text-xs text-danger-500">{errors.descripcion.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Imagen de la lista
              </label>
              <FileUpload
                onFileSelect={handleFileSelect}
                currentFile={imagenUrl}
                onRemove={handleRemoveImage}
                className="h-40"
              />
              <input type="hidden" {...register('imagen_url')} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Precio por número"
                type="number"
                step="0.01"
                placeholder="50.00"
                error={errors.precio_numero?.message}
                {...register('precio_numero', { valueAsNumber: true })}
              />

              <Input
                label="Números por lista"
                type="number"
                placeholder="50"
                error={errors.numeros_por_lista?.message}
                {...register('numeros_por_lista', { valueAsNumber: true })}
              />
            </div>

            <Input
              label="Total de listas"
              type="number"
              placeholder="10"
              error={errors.total_listas?.message}
              {...register('total_listas', { valueAsNumber: true })}
            />

            <Input
              label="Fecha del sorteo"
              type="datetime-local"
              error={errors.fecha_sorteo?.message}
              {...register('fecha_sorteo')}
            />

            <Select
              label="Modo de venta"
              value={modoVenta || 'digital'}
              onChange={(value) => setValue('modo_venta', value as 'digital' | 'fisica' | 'ambos')}
              options={[
                { value: 'digital', label: 'Digital (solo venta online)' },
                { value: 'fisica', label: 'Física (solo venta por PDF)' },
                { value: 'ambos', label: 'Ambos (online y física)' },
              ]}
            />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Datos adicionales
              </label>
              <textarea
                {...register('datos_pdf.datos_adicionales')}
                placeholder="Información adicional sobre la lista (reglas, condiciones, etc.)"
                rows={3}
                className="flex w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm ring-offset-background placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 flex-1">
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  Premios (máximo 20)
                </label>
                <button
                  type="button"
                  onClick={addPremio}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Agregar premio
                </button>
              </div>

              <div className="space-y-3">
                {fields.map((field, index: number) => (
                  <div key={field.id} className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 w-6">{index + 1}.</span>
                    <Input
                      placeholder={`Premio ${index + 1}`}
                      error={(errors.datos_pdf?.premios as any)?.[index]?.titulo?.message}
                      {...register(`datos_pdf.premios.${index}.titulo`)}
                    />
                    <button
                      type="button"
                      onClick={() => removePremio(index)}
                      className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {fields.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">
                    No hay premios agregados. Haz clic en &quot;Agregar premio&quot; para añadir uno.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-8 pt-4 border-t">
          {step > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Anterior
            </Button>
          ) : (
            <div />
          )}

          {step < 2 ? (
            <Button
              type="button"
              onClick={nextStep}
            >
              Siguiente
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button
              type="button"
              className="w-full"
              onClick={() => {
                handleSubmit(onFormSubmit, onInvalid)()
              }}
              isLoading={isLoading || isUploading}
            >
              {initialData?.titulo ? 'Actualizar lista' : 'Crear lista'}
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}