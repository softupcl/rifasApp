'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { RifaForm } from '@/components/rifas/RifaForm'
import { Card } from '@/components/ui/Card'
import toast from 'react-hot-toast'
import type { CreateRifaInput } from '@/lib/validations/rifa'

export default function CrearRifaPage() {
  const router = useRouter()
  const { isAuthenticated } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (data: CreateRifaInput) => {
    if (!isAuthenticated) {
      toast.error('Debes iniciar sesión para crear una rifa')
      router.push('/login')
      return
    }

    setIsLoading(true)
    try {
      console.log('Creando rifa con datos:', data)

      const response = await fetch('/api/rifas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()
      console.log('Respuesta del servidor:', response.status, result)

      if (!response.ok) {
        throw new Error(result.error?.message || result.message || 'Error creando rifa')
      }

      toast.success('Rifa creada exitosamente. Pendiente de aprobación.')

      router.push('/mis-rifas')
    } catch (error) {
      console.error('Error al crear rifa:', error)
      toast.error(error instanceof Error ? error.message : 'Error al crear rifa')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-accent-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Crear nueva rifa</h1>
          <p className="text-gray-500">
            Completa el formulario para crear tu rifa. Se necesita aprobación para publicarla.
          </p>
        </div>

        <Card>
          <RifaForm onSubmit={handleSubmit} isLoading={isLoading} />
        </Card>
      </div>
    </div>
  )
}