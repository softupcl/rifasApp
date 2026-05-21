'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { cn } from '@/lib/utils/cn'

export function Navbar() {
  const pathname = usePathname()
  const { user, isAuthenticated, logout } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)

  const isActive = (path: string) => pathname === path

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-accent-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">R</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Rifas App</span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link
                href="/rifas"
                className={cn(
                  'text-sm font-medium transition-colors',
                  isActive('/rifas')
                    ? 'text-brand-600'
                    : 'text-gray-600 hover:text-brand-500'
                )}
              >
                Rifas
              </Link>
              <Link
                href="/listas"
                className={cn(
                  'text-sm font-medium transition-colors',
                  isActive('/listas')
                    ? 'text-brand-600'
                    : 'text-gray-600 hover:text-brand-500'
                )}
              >
                Listas
              </Link>
              <Link
                href="/quienes-somos"
                className={cn(
                  'text-sm font-medium transition-colors',
                  isActive('/quienes-somos')
                    ? 'text-brand-600'
                    : 'text-gray-600 hover:text-brand-500'
                )}
              >
                Quiénes Somos
              </Link>
              <Link
                href="/terminos"
                className={cn(
                  'text-sm font-medium transition-colors',
                  isActive('/terminos')
                    ? 'text-brand-600'
                    : 'text-gray-600 hover:text-brand-500'
                )}
              >
                Términos
              </Link>
              <Link
                href="/privacidad"
                className={cn(
                  'text-sm font-medium transition-colors',
                  isActive('/privacidad')
                    ? 'text-brand-600'
                    : 'text-gray-600 hover:text-brand-500'
                )}
              >
                Privacidad
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <Avatar
                    src={user?.profile?.avatar_url}
                    fallback={user?.profile?.full_name || user?.email || 'U'}
                    size="sm"
                  />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 animate-fade-in">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">
                        {user?.profile?.full_name || 'Usuario'}
                      </p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                    </div>

                    <Link
                      href="/perfil"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      Mi perfil
                    </Link>

                    {user?.profile?.role === 'organizador' || user?.profile?.role === 'admin' ? (
                      <Link
                        href="/mis-rifas"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Mis rifas
                      </Link>
                    ) : null}

                    {user?.profile?.role === 'admin' && (
                      <Link
                        href="/dashboard"
                        className="block px-4 py-2 text-sm text-brand-600 font-medium hover:bg-gray-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Dashboard Admin
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false)
                        logout()
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login">
                  <Button variant="ghost" size="sm">Iniciar sesión</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Registrarse</Button>
                </Link>
              </div>
            )}

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 animate-fade-in">
            <div className="flex flex-col gap-2">
              <Link
                href="/rifas"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Rifas
              </Link>
              <Link
                href="/listas"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Listas
              </Link>
              <Link
                href="/quienes-somos"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Quiénes Somos
              </Link>
              <Link
                href="/terminos"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Términos
              </Link>
              <Link
                href="/privacidad"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Privacidad
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}