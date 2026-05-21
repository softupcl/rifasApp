'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createRifaSchema, type CreateRifaInput, type PremioInput } from '@/lib/validations/rifa'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { FileUpload } from '@/components/ui/FileUpload'
import { useUpload } from '@/hooks/useUpload'
import toast from 'react-hot-toast'
import { Plus, Minus, ChevronLeft, ChevronRight, Trophy, Image as ImageIcon } from 'lucide-react'

interface RifaFormProps {
  initialData?: Partial<CreateRifaInput>
  onSubmit: (data: CreateRifaInput) => Promise<void>
  isLoading?: boolean
}

export function RifaForm({ initialData, onSubmit, isLoading }: RifaFormProps) {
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
  } = useForm<CreateRifaInput>({
    resolver: zodResolver(createRifaSchema),
    defaultValues: {
      ...initialData,
      premios: initialData?.premios?.length ? initialData.premios : [{ titulo: '' }],
    },
  })

  const premios = watch('premios') || [{ titulo: '' }]

  useEffect(() => {
    if (initialData?.premios?.length) {
      setValue('premios', initialData.premios)
    }
  }, [initialData?.premios, setValue])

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
    const currentPremios = getValues('premios') || []
    if (currentPremios.length >= 20) {
      toast.error('Máximo 20 premios')
      return
    }
    const newPremios = [...currentPremios, { titulo: '' }]
    setValue('premios', newPremios)
  }

  const removePremio = (index: number) => {
    const currentPremios = getValues('premios') || []
    if (currentPremios.length <= 1) {
      toast.error('Debe haber al menos un premio')
      return
    }
    const newPremios = currentPremios.filter((_, i) => i !== index)
    setValue('premios', newPremios)
  }

  const updatePremio = (index: number, value: string) => {
    const currentPremios = getValues('premios') || []
    const newPremios = [...currentPremios]
    newPremios[index] = { titulo: value }
    setValue('premios', newPremios)
  }

  const nextStep = async () => {
    console.log('nextStep called, step:', step)
    if (step === 1) {
      const fieldsToValidate = ['titulo', 'precio_numero', 'total_numeros'] as const
      const isValid = await trigger(fieldsToValidate)
      console.log('Validation result:', isValid)
      if (!isValid) {
        console.log('Validation failed, not advancing')
        return
      }
    }
    console.log('Advancing to step', step + 1)
    setStep(step + 1)
  }

  const prevStep = () => {
    setStep(step - 1)
  }

  const onFormSubmit = async (data: CreateRifaInput) => {
    console.log('onFormSubmit called, data:', data)
    try {
      const filteredPremios = (data.premios || []).filter(p => p.titulo.trim() !== '')
      const dataToSubmit = {
        ...data,
        premios: filteredPremios.length > 0 ? filteredPremios : [{ titulo: '' }],
      }
      console.log('Data to submit:', dataToSubmit)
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
              label="Título de la rifa"
              placeholder="Gran rifa benéfica 2024"
              error={errors.titulo?.message}
              {...register('titulo')}
            />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Descripción
              </label>
              <textarea
                {...register('descripcion')}
                placeholder="Describe tu rifa..."
                rows={4}
                className="flex w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm ring-offset-background placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.descripcion && (
                <p className="mt-1 text-xs text-danger-500">{errors.descripcion.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Imagen de la rifa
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
                label="Total de números"
                type="number"
                placeholder="1000"
                error={errors.total_numeros?.message}
                {...register('total_numeros', { valueAsNumber: true })}
              />
            </div>

            <Input
              label="Fecha del sorteo"
              type="datetime-local"
              error={errors.fecha_sorteo?.message}
              {...register('fecha_sorteo')}
            />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Notas adicionales
              </label>
              <textarea
                {...register('notas')}
                placeholder="Información adicional..."
                rows={3}
                className="flex w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm ring-offset-background placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              />
              {errors.notas && (
                <p className="mt-1 text-xs text-danger-500">{errors.notas.message}</p>
              )}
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
                {premios.map((premio, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 w-6">{index + 1}.</span>
                    <Input
                      placeholder={`Premio ${index + 1}`}
                      value={premio.titulo}
                      onChange={(e) => updatePremio(index, e.target.value)}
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

                {premios.length === 0 && (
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
              onClick={() => {
                console.log('Clicked Siguiente button, step:', step)
                nextStep()
              }}
            >
              Siguiente
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button
              type="button"
              className="w-full"
              onClick={() => {
                console.log('Direct submit button clicked')
                handleSubmit(onFormSubmit, onInvalid)()
              }}
            >
              {isLoading ? 'Creando...' : (initialData?.titulo ? 'Actualizar rifa' : 'Crear rifa')}
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}