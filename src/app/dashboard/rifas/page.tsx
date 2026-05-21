'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { PageLoader } from '@/components/ui/Spinner'
import { useAdmin } from '@/hooks/useAdmin'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import { createClient } from '@/lib/supabase/client'
import { Select } from '@/components/ui/Select'
import type { Rifa, ListaRifa } from '@/types/app'
import toast from 'react-hot-toast'

type TipoRifa = 'rifa' | 'lista' | 'todos'

// ─── Tipos de Estado ──────────────────────────────────────────────────────────
type RifaEstado = 'borrador' | 'pendiente' | 'activa' | 'vendida' | 'sorteada' | 'cancelada'
type ListaEstado = 'borrador' | 'pendiente' | 'activa' | 'sorteada' | 'cancelada'

interface EstadoConfig {
  label: string
  bg: string
  text: string
  dot: string
}

const RIFA_ESTADOS: Record<RifaEstado, EstadoConfig> = {
  borrador:  { label: 'Borrador',  bg: 'bg-gray-100',   text: 'text-gray-700',   dot: 'bg-gray-400' },
  pendiente: { label: 'Pendiente', bg: 'bg-yellow-100',  text: 'text-yellow-800', dot: 'bg-yellow-400' },
  activa:    { label: 'Activa',    bg: 'bg-green-100',   text: 'text-green-800',  dot: 'bg-green-500' },
  vendida:   { label: 'Vendida',   bg: 'bg-blue-100',    text: 'text-blue-800',   dot: 'bg-blue-500' },
  sorteada:  { label: 'Sorteada',  bg: 'bg-purple-100',  text: 'text-purple-800', dot: 'bg-purple-500' },
  cancelada: { label: 'Cancelada', bg: 'bg-red-100',     text: 'text-red-800',    dot: 'bg-red-400' },
}

const LISTA_ESTADOS: Record<ListaEstado, EstadoConfig> = {
  borrador:  { label: 'Borrador',  bg: 'bg-gray-100',   text: 'text-gray-700',   dot: 'bg-gray-400' },
  pendiente: { label: 'Pendiente', bg: 'bg-yellow-100',  text: 'text-yellow-800', dot: 'bg-yellow-400' },
  activa:    { label: 'Activa',    bg: 'bg-green-100',   text: 'text-green-800',  dot: 'bg-green-500' },
  sorteada:  { label: 'Sorteada',  bg: 'bg-purple-100',  text: 'text-purple-800', dot: 'bg-purple-500' },
  cancelada: { label: 'Cancelada', bg: 'bg-red-100',     text: 'text-red-800',    dot: 'bg-red-400' },
}

// ─── Componente Custom Dropdown de Estado ─────────────────────────────────────
interface EstadoDropdownProps {
  value: string
  opciones: Record<string, EstadoConfig>
  isLoading: boolean
  onChange: (nuevo: string) => void
}

function EstadoDropdown({ value, opciones, isLoading, onChange }: EstadoDropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = opciones[value as keyof typeof opciones]

  // Cerrar al hacer clic fuera
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const handleSelect = (nuevoEstado: string) => {
    setOpen(false)
    if (nuevoEstado !== value) onChange(nuevoEstado)
  }

  if (!current) return null

  return (
    <div ref={ref} className="relative inline-block">
      {/* Botón activador */}
      <button
        type="button"
        disabled={isLoading}
        onClick={() => setOpen((prev) => !prev)}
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

      {/* Menú desplegable custom – completamente posicionado por React, no el OS */}
      {open && (
        <div
          className="
            absolute left-0 top-full mt-1.5 z-[9999]
            min-w-[140px] rounded-xl bg-white border border-gray-100
            shadow-xl shadow-black/10 overflow-hidden
            animate-in fade-in slide-in-from-top-1 duration-150
          "
        >
          {Object.entries(opciones).map(([key, cfg]) => (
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
export default function DashboardRifasPage() {
  const { getAllRifas, getAllListas, isLoading } = useAdmin()
  const supabase = createClient()
  const [rifas, setRifas] = useState<Rifa[]>([])
  const [listas, setListas] = useState<ListaRifa[]>([])
  const [tipoSeleccionado, setTipoSeleccionado] = useState<TipoRifa>('todos')
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [showCreateMenu, setShowCreateMenu] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const createMenuRef = useRef<HTMLDivElement>(null)

  // Cerrar menú Crear al clicar fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (createMenuRef.current && !createMenuRef.current.contains(event.target as Node)) {
        setShowCreateMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const loadData = async () => {
      setIsLoadingData(true)
      try {
        const [rifasData, listasData] = await Promise.all([
          getAllRifas(),
          getAllListas(),
        ])

        if (rifasData) setRifas(rifasData)
        if (listasData) setListas(listasData)
      } catch (error) {
        console.error('Error cargando datos:', error)
      } finally {
        setIsLoadingData(false)
      }
    }
    loadData()
  }, [getAllRifas, getAllListas])

  const handleRifaEstadoChange = useCallback(async (rifaId: string, nuevoEstado: string) => {
    setUpdatingId(rifaId)
    try {
      const { error } = await supabase
        .from('rifas')
        .update({ estado: nuevoEstado })
        .eq('id', rifaId)

      if (error) throw error
      setRifas(prev => prev.map(r => r.id === rifaId ? { ...r, estado: nuevoEstado } as Rifa : r))
      toast.success('Estado de la rifa actualizado')
    } catch (error) {
      console.error('Error al actualizar estado de rifa:', error)
      toast.error('Error al actualizar el estado')
    } finally {
      setUpdatingId(null)
    }
  }, [supabase])

  const handleListaEstadoChange = useCallback(async (listaId: string, nuevoEstado: string) => {
    setUpdatingId(listaId)
    try {
      const { error } = await supabase
        .from('listas_rifas')
        .update({ estado: nuevoEstado })
        .eq('id', listaId)

      if (error) throw error
      setListas(prev => prev.map(l => l.id === listaId ? { ...l, estado: nuevoEstado } as ListaRifa : l))
      toast.success('Estado de la lista actualizado')
    } catch (error) {
      console.error('Error al actualizar estado de lista:', error)
      toast.error('Error al actualizar el estado')
    } finally {
      setUpdatingId(null)
    }
  }, [supabase])

  if (isLoadingData) return <PageLoader />

  const rifasFiltradas = tipoSeleccionado === 'todos' || tipoSeleccionado === 'rifa' ? rifas : []
  const listasFiltradas = tipoSeleccionado === 'todos' || tipoSeleccionado === 'lista' ? listas : []
  const hayDatos = rifasFiltradas.length > 0 || listasFiltradas.length > 0

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 lg:mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestión de Rifas</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">Administra todas las rifas de la plataforma</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <Select
            value={tipoSeleccionado}
            onChange={(value) => setTipoSeleccionado(value as TipoRifa)}
            options={[
              { value: 'todos', label: 'Todos' },
              { value: 'rifa', label: 'Rifa única' },
              { value: 'lista', label: 'Listas' },
            ]}
            className="w-full sm:w-40"
          />
          <div className="relative" ref={createMenuRef}>
            <button
              onClick={() => setShowCreateMenu(!showCreateMenu)}
              className="inline-flex items-center justify-center px-5 py-2.5 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-colors shadow-lg w-full sm:w-auto"
            >
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Crear Rifa
              <svg className={`w-4 h-4 ml-2 transition-transform ${showCreateMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showCreateMenu && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-gray-100 shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <Link
                  href="/rifas/crear"
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                  onClick={() => setShowCreateMenu(false)}
                >
                  <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-600 font-semibold text-sm">R</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Rifa única</p>
                    <p className="text-xs text-gray-500">Números individuales</p>
                  </div>
                </Link>
                <div className="border-t border-gray-100" />
                <Link
                  href="/listas/crear"
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                  onClick={() => setShowCreateMenu(false)}
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-semibold text-sm">L</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Lista de rifas</p>
                    <p className="text-xs text-gray-500">Múltiples listas con números</p>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            {tipoSeleccionado === 'todos' && 'Todas las rifas'}
            {tipoSeleccionado === 'rifa' && 'Rifas únicas'}
            {tipoSeleccionado === 'lista' && 'Listas de rifas'}
          </h2>
        </div>

        {/* ── Vista Móvil y Tablet (< lg) – Tarjetas ──────────────────── */}
        <div className="block lg:hidden">
          {!hayDatos ? (
            <div className="p-6 text-center text-gray-500">No hay rifas creadas</div>
          ) : (
            <div className="flex flex-col gap-4 p-4 bg-gray-50/40">

              {/* Tarjetas de Rifas únicas */}
              {rifasFiltradas.map((rifa) => (
                <div key={rifa.id} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    {rifa.imagen_url ? (
                      <img src={rifa.imagen_url} alt={rifa.titulo} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-brand-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-brand-600 font-semibold text-lg">R</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate">{rifa.titulo}</p>
                      <p className="text-sm text-gray-500 truncate">{rifa.premio || 'Sin premio definido'}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 border-t border-b border-gray-50 py-2">
                    <div>
                      <span className="font-medium text-gray-700">Precio: </span>
                      {formatCurrency(rifa.precio_numero)}
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Números: </span>
                      {rifa.total_numeros}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                      Rifa única
                    </span>
                    {/* ✅ Custom Dropdown – sin select nativo */}
                    <EstadoDropdown
                      value={rifa.estado}
                      opciones={RIFA_ESTADOS}
                      isLoading={updatingId === rifa.id}
                      onChange={(estado) => handleRifaEstadoChange(rifa.id, estado)}
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-gray-50 pt-2.5">
                    <Link href={`/rifas/${rifa.id}`} className="px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50 rounded-lg transition-colors border border-brand-100">
                      Ver
                    </Link>
                    <Link href={`/dashboard/rifas/${rifa.id}`} className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200">
                      Editar
                    </Link>
                  </div>
                </div>
              ))}

              {/* Tarjetas de Listas */}
              {listasFiltradas.map((lista) => (
                <div key={lista.id} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    {lista.imagen_url ? (
                      <img src={lista.imagen_url} alt={lista.titulo} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-blue-600 font-semibold text-lg">L</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate">{lista.titulo}</p>
                      <p className="text-sm text-gray-500 truncate">{lista.premio || 'Sin premio definido'}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 border-t border-b border-gray-50 py-2">
                    <div>
                      <span className="font-medium text-gray-700">Precio: </span>
                      {formatCurrency(lista.precio_numero)}
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Listas: </span>
                      {lista.total_listas} × {lista.numeros_por_lista}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                      Lista
                    </span>
                    {/* ✅ Custom Dropdown */}
                    <EstadoDropdown
                      value={lista.estado}
                      opciones={LISTA_ESTADOS}
                      isLoading={updatingId === lista.id}
                      onChange={(estado) => handleListaEstadoChange(lista.id, estado)}
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-gray-50 pt-2.5">
                    <Link href={`/listas/${lista.id}`} className="px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50 rounded-lg transition-colors border border-brand-100">
                      Ver
                    </Link>
                    <Link href={`/listas/${lista.id}/editar`} className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200">
                      Editar
                    </Link>
                    <Link href={`/dashboard/listas/${lista.id}/colaboradores`} className="px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-100">
                      Colaboradores
                    </Link>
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rifas</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Precio</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Números</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {!hayDatos ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    No hay rifas creadas
                  </td>
                </tr>
              ) : (
                <>
                  {rifasFiltradas.map((rifa) => (
                    <tr key={rifa.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {rifa.imagen_url ? (
                            <img src={rifa.imagen_url} alt={rifa.titulo} className="w-10 h-10 rounded-lg object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-brand-100 flex items-center justify-center">
                              <span className="text-brand-600 font-semibold">R</span>
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900">{rifa.titulo}</p>
                            <p className="text-sm text-gray-500">{rifa.premio || 'Sin premio definido'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                          Rifa única
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {/* ✅ Custom Dropdown en escritorio también */}
                        <EstadoDropdown
                          value={rifa.estado}
                          opciones={RIFA_ESTADOS}
                          isLoading={updatingId === rifa.id}
                          onChange={(estado) => handleRifaEstadoChange(rifa.id, estado)}
                        />
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{formatCurrency(rifa.precio_numero)}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{rifa.total_numeros} números</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{formatDate(rifa.created_at)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/rifas/${rifa.id}`} className="px-3 py-1.5 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                            Ver
                          </Link>
                          <Link href={`/dashboard/rifas/${rifa.id}`} className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                            Editar
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {listasFiltradas.map((lista) => (
                    <tr key={lista.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {lista.imagen_url ? (
                            <img src={lista.imagen_url} alt={lista.titulo} className="w-10 h-10 rounded-lg object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                              <span className="text-blue-600 font-semibold">L</span>
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900">{lista.titulo}</p>
                            <p className="text-sm text-gray-500">{lista.premio || 'Sin premio definido'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          Lista
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {/* ✅ Custom Dropdown */}
                        <EstadoDropdown
                          value={lista.estado}
                          opciones={LISTA_ESTADOS}
                          isLoading={updatingId === lista.id}
                          onChange={(estado) => handleListaEstadoChange(lista.id, estado)}
                        />
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{formatCurrency(lista.precio_numero)}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{lista.total_listas} listas × {lista.numeros_por_lista}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{formatDate(lista.created_at)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/listas/${lista.id}`} className="px-3 py-1.5 text-sm font-medium text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                            Ver
                          </Link>
                          <Link href={`/listas/${lista.id}/editar`} className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                            Editar
                          </Link>
                          <Link href={`/dashboard/listas/${lista.id}/colaboradores`} className="px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            Colaboradores
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}