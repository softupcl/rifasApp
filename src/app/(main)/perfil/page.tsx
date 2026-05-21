'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Avatar } from '@/components/ui/Avatar'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import toast from 'react-hot-toast'

export default function PerfilPage() {
  const { user, fetchUser } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [fullName, setFullName] = useState(user?.profile?.full_name || '')
  const [phone, setPhone] = useState(user?.profile?.phone || '')

  const handleUpdateProfile = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, phone }),
      })

      if (!response.ok) throw new Error('Error actualizando perfil')

      await fetchUser()
      toast.success('Perfil actualizado')
    } catch (error) {
      toast.error('Error actualizando perfil')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Mi Perfil</h1>

        <Card>
          <div className="flex items-center gap-4 mb-6">
            <Avatar
              src={user?.profile?.avatar_url}
              fallback={user?.profile?.full_name || user?.email || 'U'}
              size="xl"
            />
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {user?.profile?.full_name || 'Usuario'}
              </h2>
              <p className="text-gray-500">{user?.email}</p>
              <span className="inline-block mt-1 px-2 py-0.5 bg-brand-100 text-brand-700 text-xs font-medium rounded-full">
                {user?.profile?.role}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <Input
              label="Nombre completo"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

            <Input
              label="Teléfono"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <Button onClick={handleUpdateProfile} isLoading={isLoading}>
              Guardar cambios
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}