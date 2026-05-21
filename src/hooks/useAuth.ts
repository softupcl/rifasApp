'use client'

import { useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'

export function useAuth() {
  const router = useRouter()
  const { user, isLoading, setUser, setLoading, fetchUser, signOut } = useAuthStore()
  const supabase = createClient()

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error

    if (data.user) {
      await fetchUser()
    }

    return data
  }, [supabase, fetchUser])

  const loginWithGoogle = useCallback(async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    })

    if (error) throw error
    return data
  }, [supabase])

  const register = useCallback(async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })

    if (error) throw error
    return data
  }, [supabase])

  const logout = useCallback(async () => {
    await signOut()
    router.push('/')
  }, [signOut, router])

  const isAuthenticated = !!user
  const isAdmin = user?.profile?.role === 'admin'
  const isOrganizador = user?.profile?.role === 'organizador' || isAdmin

  return {
    user,
    isLoading,
    isAuthenticated,
    isAdmin,
    isOrganizador,
    loginWithEmail,
    loginWithGoogle,
    register,
    logout,
    fetchUser,
  }
}