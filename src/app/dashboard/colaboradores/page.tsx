'use client'

import { useEffect, useState } from 'react'
import { useColaboradores } from '@/hooks/useColaboradores'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { PageLoader, ButtonSpinner } from '@/components/ui/Spinner'
import { Badge } from '@/components/ui/Badge'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function DashboardColaboradoresPage() {
  const {
    colaboradores,
    isLoading,
    fetchColaboradores,
    createColaborador,
    updateColaborador,
    deleteColaborador,
    vincular,
    desvincular,
  } = useColaboradores()

  const supabase = createClient()
  const [rifas, setRifas] = useState<any[]>([])
  const [listas, setListas] = useState<any[]>([])
  const [vinculos, setVinculos] = useState<any[]>([])

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [email, setEmail] = useState('')
  const [notas, setNotas] = useState('')

  // Vincular
  const [showVincular, setShowVincular] = useState(false)
  const [vincularColabId, setVincularColabId] = useState('')
  const [vincularRifaId, setVincularRifaId] = useState('')
  const [vincularListaId, setVincularListaId] = useState('')
  const [savingVinc, setSavingVinc] = useState(false)

  useEffect(() => {
    fetchColaboradores()
    loadRifas()
    loadVinculos()
  }, [])

  const loadVinculos = async () => {
    const { data } = await supabase
      .from('rifa_colaboradores')
      .select('id, colaborador_id, rifa_id, lista_id')
    if (data) setVinculos(data)
  }

  const loadRifas = async () => {
    const [r, l] = await Promise.all([
      supabase.from('rifas').select('id, titulo, estado').order('created_at', { ascending: false }),
      supabase.from('listas_rifas').select('id, titulo, estado').order('created_at', { ascending: false }),
    ])
    if (r.data) setRifas(r.data)
    if (l.data) setListas(l.data)
  }

  const resetForm = () => {
    setNombre('')
    setTelefono('')
    setEmail('')
    setNotas('')
    setEditingId(null)
    setShowForm(false)
  }

  const handleEdit = (c: typeof colaboradores[0]) => {
    setEditingId(c.id)
    setNombre(c.nombre)
    setTelefono(c.telefono || '')
    setEmail(c.email || '')
    setNotas(c.notas || '')
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nombre.trim()) { toast.error('El nombre es requerido'); return }
    setSaving(true)
    try {
      if (editingId) {
        await updateColaborador(editingId, {
          nombre: nombre.trim(),
          telefono: telefono.trim() || undefined,
          email: email.trim() || undefined,
          notas: notas.trim() || undefined,
        })
        toast.success('Colaborador actualizado')
      } else {
        await createColaborador({
          nombre: nombre.trim(),
          telefono: telefono.trim() || undefined,
          email: email.trim() || undefined,
          notas: notas.trim() || undefined,
        })
        toast.success('Colaborador creado')
      }
      resetForm()
    } catch (err: any) {
      toast.error(err.message || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este colaborador?')) return
    try {
      await deleteColaborador(id)
      toast.success('Colaborador eliminado')
    } catch (err: any) {
      toast.error(err.message || 'Error al eliminar')
    }
  }

  const handleVincular = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!vincularRifaId && !vincularListaId) {
      toast.error('Selecciona una rifa o lista')
      return
    }
    setSavingVinc(true)
    try {
      await vincular(vincularColabId, {
        rifa_id: vincularRifaId || undefined,
        lista_id: vincularListaId || undefined,
      })
      toast.success('Vinculado correctamente')
      setShowVincular(false)
      setVincularColabId('')
      setVincularRifaId('')
      setVincularListaId('')
      await loadVinculos()
    } catch (err: any) {
      toast.error(err.message || 'Error al vincular')
    } finally {
      setSavingVinc(false)
    }
  }

  const openVincular = (colabId: string) => {
    setVincularColabId(colabId)
    setVincularRifaId('')
    setVincularListaId('')
    setShowVincular(true)
  }

  if (isLoading && colaboradores.length === 0) return <PageLoader />

  // Agrupar vínculos por colaborador
  const vinculosPorColaborador = new Map<string, any[]>()
  for (const v of vinculos) {
    const cid = v.colaborador_id
    if (!vinculosPorColaborador.has(cid)) vinculosPorColaborador.set(cid, [])
    vinculosPorColaborador.get(cid)!.push(v)
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 lg:mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Colaboradores</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">
            Gestiona las personas que venden rifas y asígnalas a rifas o listas
          </p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); }}>
          + Nuevo colaborador
        </Button>
      </div>

      {/* Formulario Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={resetForm} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {editingId ? 'Editar colaborador' : 'Nuevo colaborador'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                <input type="text" value={nombre} onChange={e => setNombre(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="Nombre del colaborador" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                <input type="text" value={telefono} onChange={e => setTelefono(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="+51 999 888 777" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="correo@ejemplo.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
                <textarea value={notas} onChange={e => setNotas(e.target.value)} rows={2}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="Notas opcionales" />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={saving} className="flex-1">
                  {saving ? <ButtonSpinner /> : editingId ? 'Guardar cambios' : 'Crear colaborador'}
                </Button>
                <Button type="button" variant="ghost" onClick={resetForm}>Cancelar</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Vincular */}
      {showVincular && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowVincular(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Vincular a rifa o lista</h2>
            <form onSubmit={handleVincular} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rifa única</label>
                <select value={vincularRifaId} onChange={e => { setVincularRifaId(e.target.value); setVincularListaId('') }}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
                  <option value="">Ninguna</option>
                  {rifas.map(r => <option key={r.id} value={r.id}>{r.titulo} ({r.estado})</option>)}
                </select>
              </div>
              <div className="text-center text-sm text-gray-400">— o —</div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lista de rifas</label>
                <select value={vincularListaId} onChange={e => { setVincularListaId(e.target.value); setVincularRifaId('') }}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
                  <option value="">Ninguna</option>
                  {listas.map(l => <option key={l.id} value={l.id}>{l.titulo} ({l.estado})</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={savingVinc} className="flex-1">
                  {savingVinc ? <ButtonSpinner /> : 'Vincular'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setShowVincular(false)}>Cancelar</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lista */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        {colaboradores.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            No hay colaboradores registrados.
          </div>
        ) : (
          <>
            {/* Mobile cards */}
            <div className="block lg:hidden">
              <div className="flex flex-col gap-4 p-4 bg-gray-50/50">
                {colaboradores.map((c) => {
                  const links = vinculosPorColaborador.get(c.id) || []
                  return (
                    <div key={c.id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-bold text-gray-900">{c.nombre}</p>
                          {c.telefono && <p className="text-sm text-gray-500">{c.telefono}</p>}
                          {c.email && <p className="text-xs text-gray-400">{c.email}</p>}
                        </div>
                        <Badge variant={c.activo ? 'success' : 'outline'}>{c.activo ? 'Activo' : 'Inactivo'}</Badge>
                      </div>
                      {c.notas && <p className="text-xs text-gray-400 mb-3">{c.notas}</p>}
                      {links.length > 0 && (
                        <div className="mb-3 flex flex-wrap gap-1">
                          {links.map(l => (
                            <span key={l.id} className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                              {l.lista_id ? 'Lista' : 'Rifa'}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-2 flex-wrap">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(c)}>Editar</Button>
                        <Button size="sm" variant="secondary" onClick={() => openVincular(c.id)}>Vincular</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(c.id)}>Eliminar</Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Desktop table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vinculado a</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {colaboradores.map((c) => {
                    const links = vinculosPorColaborador.get(c.id) || []
                    return (
                      <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-gray-900">{c.nombre}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{c.telefono || '—'}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{c.email || '—'}</td>
                        <td className="px-6 py-4">
                          {links.length === 0 ? (
                            <span className="text-xs text-gray-400">Sin asignar</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {links.map(l => (
                                <span key={l.id} className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                                  {l.lista_id ? 'Lista' : 'Rifa'}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={c.activo ? 'success' : 'outline'}>{c.activo ? 'Activo' : 'Inactivo'}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(c)}>Editar</Button>
                            <Button size="sm" variant="secondary" onClick={() => openVincular(c.id)}>Vincular</Button>
                            <Button size="sm" variant="ghost" onClick={() => handleDelete(c.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">Eliminar</Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
