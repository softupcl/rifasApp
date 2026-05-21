'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useColaboradores } from '@/hooks/useColaboradores'
import { useAsignaciones } from '@/hooks/useAsignaciones'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { PageLoader, ButtonSpinner } from '@/components/ui/Spinner'
import { formatCurrency } from '@/lib/utils/format'
import type { ListaRifa, Colaborador, AsignacionLista, ResumenColaborador } from '@/types/app'
import toast from 'react-hot-toast'

export default function DashboardListaColaboradoresPage({
  params,
}: {
  params: { id: string }
}) {
  const listaId = params.id
  const router = useRouter()
  const supabase = createClient()

  const [lista, setLista] = useState<ListaRifa | null>(null)
  const [loadingLista, setLoadingLista] = useState(true)

  const {
    colaboradores,
    vinculos,
    fetchColaboradores,
    createColaborador,
    vincular,
    desvincular,
  } = useColaboradores(undefined, listaId)

  const {
    asignaciones,
    resumen,
    isLoading: loadingAsig,
    fetchAsignaciones,
    fetchResumen,
    createAsignacion,
    devolverAsignacion,
    reasignarAsignacion,
    registrarVenta,
  } = useAsignaciones(listaId)

  // Estados del modal de asignación
  const [showAsignar, setShowAsignar] = useState(false)
  const [asigColaboradorId, setAsigColaboradorId] = useState('')
  const [asigSerieDesde, setAsigSerieDesde] = useState(1)
  const [asigSerieHasta, setAsigSerieHasta] = useState(1)
  const [asigNotas, setAsigNotas] = useState('')
  const [savingAsig, setSavingAsig] = useState(false)

  // Estados del modal de venta física
  const [showVenta, setShowVenta] = useState(false)
  const [ventaColaboradorId, setVentaColaboradorId] = useState('')
  const [ventaSerieDesde, setVentaSerieDesde] = useState(1)
  const [ventaSerieHasta, setVentaSerieHasta] = useState(1)
  const [ventaCompradorNombre, setVentaCompradorNombre] = useState('')
  const [ventaCompradorPhone, setVentaCompradorPhone] = useState('')
  const [ventaEstadoPago, setVentaEstadoPago] = useState<'pagado' | 'pendiente_pago'>('pagado')
  const [ventaMetodoPago, setVentaMetodoPago] = useState('')
  const [ventaNotas, setVentaNotas] = useState('')
  const [savingVenta, setSavingVenta] = useState(false)

  // Modal de nuevo colaborador rápido
  const [showNewColab, setShowNewColab] = useState(false)
  const [newColabNombre, setNewColabNombre] = useState('')
  const [newColabTelefono, setNewColabTelefono] = useState('')
  const [savingNewColab, setSavingNewColab] = useState(false)

  // Reasignar
  const [reasignarAsigId, setReasignarAsigId] = useState<string | null>(null)
  const [reasignarNuevoColab, setReasignarNuevoColab] = useState('')

  // Vincular/desvincular
  const [showVincular, setShowVincular] = useState(false)
  const [vincularColabId, setVincularColabId] = useState('')
  const [savingVinc, setSavingVinc] = useState(false)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('listas_rifas')
        .select('*')
        .eq('id', listaId)
        .single()
      setLista(data)
      setLoadingLista(false)
    }
    load()
    fetchColaboradores()
    fetchAsignaciones()
    fetchResumen()
  }, [listaId])

  // Handlers
  const handleAsignar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!asigColaboradorId) { toast.error('Selecciona un colaborador'); return }
    setSavingAsig(true)
    try {
      await createAsignacion({
        colaborador_id: asigColaboradorId,
        numero_serie_desde: asigSerieDesde,
        numero_serie_hasta: asigSerieHasta,
        notas: asigNotas || undefined,
      })
      toast.success('Talonarios asignados')
      setShowAsignar(false)
      setAsigColaboradorId('')
      setAsigNotas('')
    } catch (err: any) {
      toast.error(err.message || 'Error al asignar')
    } finally {
      setSavingAsig(false)
    }
  }

  const handleDevolver = async (asigId: string) => {
    if (!confirm('¿Devolver estos talonarios? Los números no vendidos se liberarán.')) return
    try {
      await devolverAsignacion(asigId)
      toast.success('Talonarios devueltos')
    } catch (err: any) {
      toast.error(err.message || 'Error al devolver')
    }
  }

  const handleReasignar = async () => {
    if (!reasignarAsigId || !reasignarNuevoColab) {
      toast.error('Selecciona un colaborador de destino')
      return
    }
    try {
      await reasignarAsignacion(reasignarAsigId, reasignarNuevoColab)
      toast.success('Talonarios reasignados')
      setReasignarAsigId(null)
      setReasignarNuevoColab('')
    } catch (err: any) {
      toast.error(err.message || 'Error al reasignar')
    }
  }

  const handleVentaMasiva = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!ventaColaboradorId) { toast.error('Selecciona un colaborador'); return }
    if (!lista) { toast.error('Lista no cargada'); return }
    const cantPorTalonario = lista.numeros_por_lista
    setSavingVenta(true)
    try {
      const numeros: { numero_serie: number; numero_valor: number }[] = []
      for (let s = ventaSerieDesde; s <= ventaSerieHasta; s++) {
        for (let v = 1; v <= cantPorTalonario; v++) {
          numeros.push({ numero_serie: s, numero_valor: v })
        }
      }

      const result = await registrarVenta({
        colaborador_id: ventaColaboradorId,
        numeros,
        comprador_nombre: ventaCompradorNombre || undefined,
        comprador_phone: ventaCompradorPhone || undefined,
        estado_pago: ventaEstadoPago,
        metodo_pago: ventaMetodoPago || undefined,
        notas: ventaNotas || undefined,
      })

      if (result.errores && result.errores.length > 0) {
        toast.error(`${result.vendidos} vendidos, ${result.errores.length} errores`)
      } else {
        toast.success(`${result.vendidos} números vendidos`)
      }
      setShowVenta(false)
      resetVentaForm()
    } catch (err: any) {
      toast.error(err.message || 'Error al registrar venta')
    } finally {
      setSavingVenta(false)
    }
  }

  const resetVentaForm = () => {
    setVentaColaboradorId('')
    setVentaSerieDesde(1)
    setVentaSerieHasta(1)
    setVentaCompradorNombre('')
    setVentaCompradorPhone('')
    setVentaEstadoPago('pagado')
    setVentaMetodoPago('')
    setVentaNotas('')
  }

  const handleNewColab = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newColabNombre.trim()) { toast.error('Nombre requerido'); return }
    setSavingNewColab(true)
    try {
      await createColaborador({
        nombre: newColabNombre.trim(),
        telefono: newColabTelefono.trim() || undefined,
        lista_id: listaId,
      })
      toast.success('Colaborador creado y vinculado')
      setShowNewColab(false)
      setNewColabNombre('')
      setNewColabTelefono('')
      await fetchColaboradores()
    } catch (err: any) {
      toast.error(err.message || 'Error al crear')
    } finally {
      setSavingNewColab(false)
    }
  }

  const handleVincular = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!vincularColabId) { toast.error('Selecciona un colaborador'); return }
    setSavingVinc(true)
    try {
      await vincular(vincularColabId, { lista_id: listaId })
      toast.success('Colaborador vinculado a la lista')
      setShowVincular(false)
      setVincularColabId('')
      await fetchColaboradores()
    } catch (err: any) {
      toast.error(err.message || 'Error al vincular')
    } finally {
      setSavingVinc(false)
    }
  }

  const handleDesvincular = async (colaboradorId: string) => {
    if (!confirm('¿Desvincular este colaborador de la lista?')) return
    try {
      await desvincular(colaboradorId, { lista_id: listaId })
      toast.success('Colaborador desvinculado')
      await fetchColaboradores()
    } catch (err: any) {
      toast.error(err.message || 'Error al desvincular')
    }
  }

  const getColaboradorNombre = (id: string) =>
    colaboradores.find(c => c.id === id)?.nombre || 'Desconocido'

  // Colaboradores ya vinculados (sus IDs)
  const vinculadosIds = new Set(vinculos.map((v) => v.colaborador_id))
  // Colaboradores disponibles para vincular (todos - ya vinculados, activos)
  const disponiblesParaVincular = colaboradores.filter(c => c.activo && !vinculadosIds.has(c.id))

  if (loadingLista || loadingAsig) return <PageLoader />

  if (!lista) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Lista no encontrada</p>
        <Button variant="outline" onClick={() => router.push('/dashboard')} className="mt-4">
          Volver al panel
        </Button>
      </div>
    )
  }

  const totalTalonarios = lista.total_listas
  const cantPorTalonario = lista.numeros_por_lista
  const talonariosAsignados = asignaciones
    .filter(a => a.estado === 'asignado')
    .reduce((sum, a) => sum + (a.numero_serie_hasta - a.numero_serie_desde + 1), 0)
  const talonariosDisponibles = totalTalonarios - talonariosAsignados

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Cabecera */}
      <div className="mb-6 lg:mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <button
            onClick={() => router.back()}
            className="text-sm text-gray-500 hover:text-gray-700 mb-1"
          >
            &larr; Volver
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{lista.titulo}</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Colaboradores y talonarios &middot; {totalTalonarios} talonarios &middot;{' '}
            {talonariosAsignados} asignados &middot; {talonariosDisponibles} libres
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button onClick={() => { setShowNewColab(true) }} variant="outline" size="sm">
            + Colaborador rápido
          </Button>
          <Button onClick={() => setShowVincular(true)} variant="outline" size="sm">
            + Vincular colaborador
          </Button>
          <Button onClick={() => setShowAsignar(true)}>
            + Asignar talonarios
          </Button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Total talonarios</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{totalTalonarios}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Asignados</p>
          <p className="text-2xl font-bold text-brand-600 mt-1">{talonariosAsignados}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Disponibles</p>
          <p className="text-2xl font-bold text-gray-400 mt-1">{talonariosDisponibles}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Colaboradores</p>
          <p className="text-2xl font-bold text-accent-600 mt-1">{resumen.length}</p>
        </div>
      </div>

      {/* Colaboradores vinculados */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          Colaboradores vinculados ({vinculos.length})
        </h2>
        {vinculos.length === 0 ? (
          <p className="text-sm text-gray-500">No hay colaboradores vinculados a esta lista.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {vinculos.map((v: any) => {
              const colab = v.colaboradores
              const nombre = colab?.nombre || getColaboradorNombre(v.colaborador_id)
              return (
                <div key={v.id} className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
                  <span className="text-sm font-medium text-gray-900">{nombre}</span>
                  <button
                    onClick={() => handleDesvincular(v.colaborador_id)}
                    className="text-red-400 hover:text-red-600 text-xs font-medium"
                  >
                    Desvincular
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Resumen por colaborador */}
      {resumen.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Resumen por colaborador</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {resumen.map((r) => (
              <div key={r.colaborador_id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-3">{r.colaborador_nombre}</h3>
                <p className="text-xs text-gray-500 mb-2">
                  Talonarios {r.serie_desde} al {r.serie_hasta}
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-gray-50 rounded-xl p-2 text-center">
                    <p className="text-xs text-gray-500">Vendidos</p>
                    <p className="font-bold text-success-600">{r.total_vendidos}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-2 text-center">
                    <p className="text-xs text-gray-500">Pagados</p>
                    <p className="font-bold text-brand-600">{r.total_pagados}</p>
                  </div>
                  <div className="bg-amber-50 rounded-xl p-2 text-center">
                    <p className="text-xs text-amber-600">Pendientes pago</p>
                    <p className="font-bold text-amber-700">{r.total_pendientes_pago}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-2 text-center">
                    <p className="text-xs text-gray-500">Disponibles</p>
                    <p className="font-bold text-gray-600">{r.total_disponibles}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lista de asignaciones */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            Asignaciones ({asignaciones.filter(a => a.estado === 'asignado').length} activas)
          </h2>
        </div>

        {asignaciones.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            No hay talonarios asignados aún. Usa el botón &ldquo;Asignar talonarios&rdquo; para empezar.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Colaborador</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Talonarios</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {asignaciones.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-gray-900">
                      {getColaboradorNombre(a.colaborador_id)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      Serie {a.numero_serie_desde} – {a.numero_serie_hasta}{' '}
                      <span className="text-gray-400 text-xs">
                        ({a.numero_serie_hasta - a.numero_serie_desde + 1} tal.)
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={
                        a.estado === 'asignado' ? 'success' :
                        a.estado === 'devuelto' ? 'warning' : 'outline'
                      }>
                        {a.estado}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(a.fecha_asignacion).toLocaleDateString('es-PE')}
                    </td>
                    <td className="px-6 py-4">
                      {a.estado === 'asignado' && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleDevolver(a.id)}>
                            Devolver
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => {
                            setReasignarAsigId(a.id)
                            setReasignarNuevoColab('')
                          }}>
                            Reasignar
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Botón venta física masiva */}
      <div className="mt-6">
        <Button variant="secondary" onClick={() => {
          setShowVenta(true)
          resetVentaForm()
        }}>
          Registrar venta física masiva
        </Button>
      </div>

      {/* ─── MODALES ──────────────────────────────── */}

      {/* Modal: Asignar talonarios */}
      {showAsignar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowAsignar(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Asignar talonarios</h2>
            <form onSubmit={handleAsignar} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Colaborador</label>
                <select
                  value={asigColaboradorId}
                  onChange={e => setAsigColaboradorId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required
                >
                  <option value="">Seleccionar colaborador...</option>
                  {colaboradores.filter(c => c.activo).map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Serie desde</label>
                  <input
                    type="number" min={1} max={totalTalonarios}
                    value={asigSerieDesde}
                    onChange={e => setAsigSerieDesde(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Serie hasta</label>
                  <input
                    type="number" min={asigSerieDesde} max={totalTalonarios}
                    value={asigSerieHasta}
                    onChange={e => setAsigSerieHasta(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
                <input
                  type="text" value={asigNotas} onChange={e => setAsigNotas(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="Opcional"
                />
              </div>
              <p className="text-xs text-gray-400">
                Se asignarán {(asigSerieHasta - asigSerieDesde + 1)} talonarios &times; {cantPorTalonario} números ={' '}
                {(asigSerieHasta - asigSerieDesde + 1) * cantPorTalonario} boletos
              </p>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={savingAsig} className="flex-1">
                  {savingAsig ? <ButtonSpinner /> : 'Asignar'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setShowAsignar(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Venta física masiva */}
      {showVenta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowVenta(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Registrar venta física masiva</h2>
            <form onSubmit={handleVentaMasiva} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Colaborador</label>
                <select
                  value={ventaColaboradorId}
                  onChange={e => setVentaColaboradorId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required
                >
                  <option value="">Seleccionar colaborador...</option>
                  {colaboradores.filter(c => c.activo).map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Serie desde</label>
                  <input
                    type="number" min={1} max={totalTalonarios}
                    value={ventaSerieDesde}
                    onChange={e => setVentaSerieDesde(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Serie hasta</label>
                  <input
                    type="number" min={ventaSerieDesde} max={totalTalonarios}
                    value={ventaSerieHasta}
                    onChange={e => setVentaSerieHasta(Number(e.target.value))}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  />
                </div>
              </div>
              <p className="text-xs text-gray-400">
                Se marcarán {(ventaSerieHasta - ventaSerieDesde + 1) * cantPorTalonario} boletos como vendidos
              </p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del comprador</label>
                <input
                  type="text" value={ventaCompradorNombre}
                  onChange={e => setVentaCompradorNombre(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="Opcional"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono del comprador</label>
                <input
                  type="text" value={ventaCompradorPhone}
                  onChange={e => setVentaCompradorPhone(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="Opcional"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado de pago</label>
                <div className="flex gap-2">
                  <label className={`flex-1 rounded-xl border-2 px-4 py-3 text-center text-sm font-medium cursor-pointer transition-all ${
                    ventaEstadoPago === 'pagado'
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}>
                    <input
                      type="radio" name="estadoPago" value="pagado" checked={ventaEstadoPago === 'pagado'}
                      onChange={() => setVentaEstadoPago('pagado')} className="sr-only"
                    />
                    Pagado
                  </label>
                  <label className={`flex-1 rounded-xl border-2 px-4 py-3 text-center text-sm font-medium cursor-pointer transition-all ${
                    ventaEstadoPago === 'pendiente_pago'
                      ? 'border-amber-500 bg-amber-50 text-amber-700'
                      : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}>
                    <input
                      type="radio" name="estadoPago" value="pendiente_pago" checked={ventaEstadoPago === 'pendiente_pago'}
                      onChange={() => setVentaEstadoPago('pendiente_pago')} className="sr-only"
                    />
                    Pendiente
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Método de pago</label>
                <input
                  type="text" value={ventaMetodoPago}
                  onChange={e => setVentaMetodoPago(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  placeholder="Efectivo, yape, plin..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
                <textarea
                  value={ventaNotas} onChange={e => setVentaNotas(e.target.value)} rows={2}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={savingVenta} className="flex-1">
                  {savingVenta ? <ButtonSpinner /> : 'Registrar venta'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setShowVenta(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Nuevo colaborador rápido */}
      {showNewColab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowNewColab(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Nuevo colaborador</h2>
            <form onSubmit={handleNewColab} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
                <input
                  type="text" value={newColabNombre} onChange={e => setNewColabNombre(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                <input
                  type="text" value={newColabTelefono} onChange={e => setNewColabTelefono(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={savingNewColab} className="flex-1">
                  {savingNewColab ? <ButtonSpinner /> : 'Crear'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setShowNewColab(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Reasignar */}
      {reasignarAsigId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setReasignarAsigId(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Reasignar talonarios</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nuevo colaborador</label>
                <select
                  value={reasignarNuevoColab}
                  onChange={e => setReasignarNuevoColab(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">Seleccionar...</option>
                  {colaboradores.filter(c => c.activo).map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <Button onClick={handleReasignar} className="flex-1">
                  Reasignar
                </Button>
                <Button variant="ghost" onClick={() => setReasignarAsigId(null)}>
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Vincular colaborador */}
      {showVincular && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowVincular(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Vincular colaborador a la lista</h2>
            {disponiblesParaVincular.length === 0 ? (
              <p className="text-sm text-gray-500 mb-4">Todos los colaboradores ya están vinculados.</p>
            ) : (
              <form onSubmit={handleVincular} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Colaborador</label>
                  <select
                    value={vincularColabId}
                    onChange={e => setVincularColabId(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  >
                    <option value="">Seleccionar...</option>
                    {disponiblesParaVincular.map(c => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="submit" disabled={savingVinc} className="flex-1">
                    {savingVinc ? <ButtonSpinner /> : 'Vincular'}
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => setShowVincular(false)}>
                    Cancelar
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
