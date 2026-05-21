'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/ui/Spinner'
import { useAdmin } from '@/hooks/useAdmin'
import { formatDate } from '@/lib/utils/format'
import toast from 'react-hot-toast'

type RoleType = 'admin' | 'organizador' | 'user'

interface RolConfig {
  label: string
  bg: string
  text: string
  dot: string
}

const ROL_OPTIONS: Record<RoleType, RolConfig> = {
  user:        { label: 'Usuario',        bg: 'bg-gray-100',  text: 'text-gray-700',   dot: 'bg-gray-400' },
  organizador: { label: 'Organizador',    bg: 'bg-brand-100', text: 'text-brand-700',  dot: 'bg-brand-400' },
  admin:       { label: 'Administrador',  bg: 'bg-red-100',   text: 'text-red-700',    dot: 'bg-red-400' },
}

// ─── Custom Dropdown de Rol (Escritorio) ──────────────────────────────────────
interface RolDropdownProps {
  value: RoleType
  isLoading: boolean
  onChange: (role: RoleType) => void
}

function RolDropdown({ value, isLoading, onChange }: RolDropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = ROL_OPTIONS[value]

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const handleSelect = (role: RoleType) => {
    setOpen(false)
    if (role !== value) onChange(role)
  }

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        disabled={isLoading}
        onClick={() => setOpen(prev => !prev)}
        className={`
          inline-flex items-center gap-2 pl-2.5 pr-2 py-1.5 rounded-full text-xs font-semibold
          cursor-pointer select-none transition-all
          disabled:opacity-50 disabled:cursor-not-allowed
          ${current.bg} ${current.text}
          hover:opacity-90 active:scale-95
        `}
      >
        {isLoading ? (
          <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ) : (
          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${current.dot}`} />
        )}
        <span>{current.label}</span>
        <svg
          className={`w-3 h-3 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 z-[9999] min-w-[160px] rounded-xl bg-white border border-gray-100 shadow-xl shadow-black/10 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
          {(Object.entries(ROL_OPTIONS) as [RoleType, RolConfig][]).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSelect(key)}
              className={`
                w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold
                transition-colors text-left
                ${value === key ? `${cfg.bg} ${cfg.text}` : 'text-gray-700 hover:bg-gray-50'}
              `}
            >
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
              {cfg.label}
              {value === key && (
                <svg className={`ml-auto w-3.5 h-3.5 ${cfg.text}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Página principal ──────────────────────────────────────────────────────────
export default function DashboardUsuariosPage() {
  const { getAllUsuarios, updateUsuarioRol } = useAdmin()
  const [usuarios, setUsuarios] = useState<any[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setIsLoadingData(true)
    try {
      const data = await getAllUsuarios()
      setUsuarios(data || [])
    } catch (error) {
      console.error('Error cargando usuarios:', error)
      toast.error('Error al cargar la lista de usuarios')
    } finally {
      setIsLoadingData(false)
    }
  }, [getAllUsuarios])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleUpdateRol = useCallback(async (userId: string, newRole: RoleType) => {
    setUpdatingId(userId)
    try {
      await updateUsuarioRol(userId, newRole)
      setUsuarios(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u))
      toast.success('Rol de usuario actualizado')
    } catch (error) {
      console.error('Error actualizando rol:', error)
      toast.error('Error al actualizar el rol')
    } finally {
      setUpdatingId(null)
    }
  }, [updateUsuarioRol])

  const getInitials = (name: string | null) => {
    if (!name) return 'U'
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':       return <Badge variant="danger">Administrador</Badge>
      case 'organizador': return <Badge variant="secondary">Organizador</Badge>
      default:            return <Badge variant="outline">Usuario</Badge>
    }
  }

  if (isLoadingData) return <PageLoader />

  const hayUsuarios = usuarios.length > 0

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 lg:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestión de Usuarios</h1>
        <p className="text-gray-500 mt-1 text-sm sm:text-base">Administra los roles y permisos de los usuarios</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Todos los usuarios</h2>
        </div>

        {/* ── Vista Móvil y Tablet (< lg) – Tarjetas ─────────────────── */}
        <div className="block lg:hidden">
          {!hayUsuarios ? (
            <div className="p-12 text-center text-gray-500">No se encontraron usuarios registrados</div>
          ) : (
            <div className="flex flex-col gap-4 p-4 bg-gray-50/50">
              {usuarios.map((usuario) => (
                <div key={usuario.id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
                      {getInitials(usuario.full_name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-gray-900 text-base truncate">{usuario.full_name || 'Usuario General'}</p>
                      <p className="text-xs text-gray-500 truncate">{usuario.phone || 'Sin teléfono'}</p>
                    </div>
                    <div>{getRoleBadge(usuario.role)}</div>
                  </div>

                  <div className="border-t border-b border-gray-50 py-2.5 flex flex-col gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-medium text-xs">Registro:</span>
                      <span className="text-gray-500 text-xs">{formatDate(usuario.created_at)}</span>
                    </div>
                  </div>

                  {/* Botonera táctil de roles – sin <select>, sin bugs de iOS */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-gray-400">Asignar Rol:</span>
                    <div className="grid grid-cols-3 gap-2">
                      {(Object.entries(ROL_OPTIONS) as [RoleType, RolConfig][]).map(([role, cfg]) => (
                        <button
                          key={role}
                          type="button"
                          disabled={updatingId === usuario.id}
                          onClick={() => handleUpdateRol(usuario.id, role)}
                          className={`
                            py-2 px-2 rounded-xl text-xs font-bold transition-all text-center border
                            active:scale-95 disabled:opacity-50
                            ${usuario.role === role
                              ? `${cfg.bg.replace('100', '500')} border-transparent text-white shadow-sm`
                              : `bg-white border-gray-200 text-gray-500 hover:bg-gray-50`
                            }
                          `}
                        >
                          {cfg.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Vista Escritorio (>= lg) – Tabla ────────────────────────── */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Registro</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cambiar Rol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {!hayUsuarios ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No se encontraron usuarios registrados
                  </td>
                </tr>
              ) : (
                usuarios.map((usuario) => (
                  <tr key={usuario.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {getInitials(usuario.full_name)}
                        </div>
                        <span className="font-semibold text-gray-900">{usuario.full_name || 'Usuario General'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{usuario.phone || '—'}</td>
                    <td className="px-6 py-4">{getRoleBadge(usuario.role)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{formatDate(usuario.created_at)}</td>
                    <td className="px-6 py-4">
                      {/* ✅ Custom Dropdown en escritorio */}
                      <RolDropdown
                        value={usuario.role as RoleType}
                        isLoading={updatingId === usuario.id}
                        onChange={(role) => handleUpdateRol(usuario.id, role)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}