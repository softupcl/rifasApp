import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createClient } from '@/lib/supabase/client'
import type { Profile, UserRole } from '@/types/app'
import toast from 'react-hot-toast'

interface AuthState {
  user: { id: string; email: string; profile: Profile } | null
  isLoading: boolean
  setUser: (user: AuthState['user']) => void
  setLoading: (loading: boolean) => void
  signOut: () => Promise<void>
  fetchUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,

      setUser: (user) => set({ user }),

      setLoading: (isLoading) => set({ isLoading }),

      signOut: async () => {
        const supabase = createClient()
        await supabase.auth.signOut()
        set({ user: null })
      },

      fetchUser: async () => {
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
          if (authError) {
            console.warn('Session error:', authError.message)
          }
          set({ user: null, isLoading: false })
          return
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (profileError) {
          console.error('Error fetching profile:', profileError)
        }

        set({
          user: profile ? { id: user.id, email: user.email!, profile } : null,
          isLoading: false,
        })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user }),
    }
  )
)