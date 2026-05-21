'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { PageLoader } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useLista } from '@/hooks/useLista'
import { useAuth } from '@/hooks/useAuth'
import { formatCurrency, formatDate } from '@/lib/utils/format'
import toast from 'react-hot-toast'
import confetti from 'canvas-confetti'
import { Edit, ArrowLeft, Package, DollarSign, Users, FileText, ShoppingCart, X } from 'lucide-react'

interface NumeroSeleccionado {
  numero_serie: number
  numero_valor: number
}

export default function ListaDetallePage() {
  const params = useParams()
  const listaId = params.id as string
  const { lista, numeros, isLoading, fetchLista, updateDatosPdf, generarPdf, updateEstado } = useLista(listaId)
  const { user, isAdmin } = useAuth()

  // Purchase flow state
  const [selectedNumbers, setSelectedNumbers] = useState<NumeroSeleccionado[]>([])
  const [showCompraForm, setShowCompraForm] = useState(false)
  const [compradorNombre, setCompradorNombre] = useState('')
  const [compradorEmail, setCompradorEmail] = useState('')
  const [compradorPhone, setCompradorPhone] = useState('')
  const [metodoPago, setMetodoPago] = useState('')
  const [isComprando, setIsComprando] = useState(false)

  // Owner states
  const [isAprobando, setIsAprobando] = useState(false)
  const [isGenerando, setIsGenerando] = useState(false)

  const isOwner = user?.id === lista?.organizador_id || isAdmin
  const modoDigital = lista?.modo_venta === 'digital' || lista?.modo_venta === 'ambos'

  useEffect(() => {
    if (listaId) fetchLista()
  }, [listaId, fetchLista])

  const handleAprobarLista = async () => {
    setIsAprobando(true)
    try {
      await updateEstado('activa')
      toast.success('Lista aprobada y publicada')
      await fetchLista()
    } catch {
      toast.error('Error al aprobar la lista')
    } finally {
      setIsAprobando(false)
    }
  }

  const handleSelectNumero = (serie: number, valor: number) => {
    setSelectedNumbers(prev => {
      const exists = prev.find(n => n.numero_serie === serie && n.numero_valor === valor)
      if (exists) {
        return prev.filter(n => !(n.numero_serie === serie && n.numero_valor === valor))
      }
      return [...prev, { numero_serie: serie, numero_valor: valor }]
    })
  }

  const isSelected = (serie: number, valor: number) =>
    selectedNumbers.some(n => n.numero_serie === serie && n.numero_valor === valor)

  const handleComprar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!compradorNombre.trim() || !compradorEmail.trim() || !metodoPago) {
      toast.error('Completa nombre, email y método de pago')
      return
    }
    setIsComprando(true)
    try {
      const response = await fetch('/api/listas/comprar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lista_id: listaId,
          numeros: selectedNumbers,
          comprador_nombre: compradorNombre.trim(),
          comprador_email: compradorEmail.trim(),
          comprador_phone: compradorPhone.trim() || undefined,
          metodo_pago: metodoPago,
        }),
      })

      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Error al comprar')

      confetti({
        particleCount: 100,
        spread: 60,
        origin: { y: 0.6 },
      })

      toast.success(`¡${selectedNumbers.length} número(s) reservado(s)!`)
      setSelectedNumbers([])
      setShowCompraForm(false)
      setCompradorNombre('')
      setCompradorEmail('')
      setCompradorPhone('')
      setMetodoPago('')
      fetchLista()
    } catch (err: any) {
      toast.error(err.message || 'Error al procesar la compra')
    } finally {
      setIsComprando(false)
    }
  }

  if (isLoading) return <PageLoader />

  if (!lista) {
    return (
      <div className="p-6 lg:p-8 text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Lista no encontrada</h2>
        <Link href="/listas"><Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" />Volver</Button></Link>
      </div>
    )
  }

  const totalNumeros = lista.numeros_por_lista * lista.total_listas
  const numerosVendidos = numeros.filter(n => n.estado === 'pagado' || n.estado === 'vendido_fisico').length
  const progreso = totalNumeros > 0 ? Math.round((numerosVendidos / totalNumeros) * 100) : 0

  const estadoVariant = {
    borrador: 'secondary', pendiente: 'warning', activa: 'success',
    sorteada: 'gold', cancelada: 'danger',
  } as const

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/listas" className="text-brand-500 hover:text-brand-600 flex items-center gap-1">
            ← Volver a listas
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left column: info + grid */}
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{lista.titulo}</h1>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={estadoVariant[lista.estado as keyof typeof estadoVariant]}>{lista.estado}</Badge>
                    {modoDigital && <Badge variant="success">Compra online</Badge>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-brand-600">{formatCurrency(lista.precio_numero)}</p>
                  <p className="text-sm text-gray-400">por número</p>
                </div>
              </div>

              {lista.descripcion && <p className="text-gray-600 mb-4">{lista.descripcion}</p>}

              {lista.imagen_url && (
                <div className="mb-6 rounded-xl overflow-hidden">
                  <img src={lista.imagen_url} alt={lista.titulo} className="w-full h-64 object-cover" />
                </div>
              )}

              {/* Premios */}
              {(() => {
                const premiosPdf = (lista.datos_pdf as any)?.premios
                if (premiosPdf && Array.isArray(premiosPdf) && premiosPdf.length > 0 && premiosPdf.some((p: any) => p.titulo?.trim())) {
                  return (
                    <div className="bg-accent-50 border border-accent-200 rounded-xl p-5 mb-4">
                      <h3 className="text-sm text-accent-600 font-bold mb-3 flex items-center gap-1.5">
                        <span>🎁</span> Premios
                      </h3>
                      <div className="space-y-2">
                        {premiosPdf.filter((p: any) => p.titulo?.trim()).map((premio: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-3 bg-white/60 border border-accent-100 rounded-xl p-3">
                            <span className="flex-shrink-0 w-6 h-6 bg-accent-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                              {idx + 1}
                            </span>
                            <span className="text-gray-800 font-semibold text-sm">{premio.titulo}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                }
                if (lista.premio) {
                  return (
                    <div className="bg-accent-50 border border-accent-200 rounded-xl p-4 mb-4">
                      <p className="text-sm text-accent-600 font-medium mb-1">Premio</p>
                      <p className="text-xl font-bold text-accent-700">{lista.premio}</p>
                    </div>
                  )
                }
                return null
              })()}
            </Card>

            {/* Purchase flow for digital/ambos */}
            {modoDigital && lista.estado === 'activa' && (
              <Card>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Selecciona tus números</h2>

                <div className="space-y-4">
                  {Array.from({ length: lista.total_listas }, (_, i) => i + 1).map(numSerie => {
                    const numerosSerie = numeros.filter(n => n.numero_serie === numSerie)
                    if (numerosSerie.length === 0) return null

                    return (
                      <div key={numSerie} className="border border-gray-100 rounded-xl p-3">
                        <h4 className="text-sm font-bold text-gray-700 mb-2">Talonario #{numSerie}</h4>
                        <div className="grid grid-cols-8 sm:grid-cols-10 gap-1">
                          {numerosSerie.map(num => {
                            const sel = isSelected(num.numero_serie, num.numero_valor)
                            const canSelect = num.estado === 'disponible'
                            return (
                              <button
                                key={num.id}
                                onClick={() => canSelect && handleSelectNumero(num.numero_serie, num.numero_valor)}
                                disabled={!canSelect}
                                className={`aspect-square flex items-center justify-center rounded-lg text-xs font-bold transition-all
                                  ${sel ? 'bg-brand-500 text-white ring-2 ring-brand-300 scale-105' :
                                    canSelect ? 'bg-green-100 text-green-800 hover:bg-green-200 cursor-pointer' :
                                    'bg-red-100 text-red-800 cursor-not-allowed opacity-60'}`}
                              >
                                {num.numero_valor}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {!user && (
                  <div className="mt-6 bg-indigo-50 border border-indigo-100 rounded-2xl p-5 text-center">
                    <p className="text-indigo-950 font-bold mb-2">Compra rápida disponible</p>
                    <p className="text-xs text-indigo-700 mb-4">
                      Puedes reservar números ingresando tu correo. Si lo prefieres, inicia sesión.
                    </p>
                    <Link href="/login">
                      <Button size="sm" variant="secondary">Iniciar Sesión</Button>
                    </Link>
                  </div>
                )}

                {selectedNumbers.length > 0 && (
                  <div className="mt-6 bg-brand-50 border border-brand-200 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-medium text-gray-900">{selectedNumbers.length} número(s)</p>
                        <p className="text-sm text-gray-500">
                          Total: {formatCurrency(selectedNumbers.length * lista.precio_numero)}
                        </p>
                      </div>
                      <Button onClick={() => {
                        setShowCompraForm(true)
                        setCompradorNombre(user?.profile?.full_name || '')
                        setCompradorEmail(user?.email || '')
                      }}>
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Reservar
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedNumbers.map((n, i) => (
                        <span key={i} className="bg-brand-500 text-white px-2 py-0.5 rounded-full text-xs font-medium">
                          S{n.numero_serie}-{n.numero_valor}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            )}

            {/* Non-digital states: no number grid needed */}
            {(!modoDigital || lista.estado !== 'activa') && (
              <Card className="text-center py-12 text-gray-500">
                {lista.estado === 'pendiente' && 'Esta lista está pendiente de aprobación'}
                {lista.estado === 'sorteada' && 'Esta lista ya fue sorteada'}
                {lista.estado === 'cancelada' && 'Esta lista fue cancelada'}
                {lista.estado === 'activa' && !modoDigital && 'Esta lista es de venta física, los números se venden mediante los talonarios impresos'}
              </Card>
            )}
          </div>

          {/* Right column: stats + actions */}
          <div className="space-y-6">
            <Card>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Estadísticas</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                  <Package className="w-5 h-5 text-blue-600" />
                  <div><p className="text-sm text-gray-500">Total talonarios</p>
                    <p className="font-bold text-gray-900">{lista.total_listas}</p></div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-xl">
                  <FileText className="w-5 h-5 text-purple-600" />
                  <div><p className="text-sm text-gray-500">Números por talonario</p>
                    <p className="font-bold text-gray-900">{lista.numeros_por_lista}</p></div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-xl">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <div><p className="text-sm text-gray-500">Precio</p>
                    <p className="font-bold text-gray-900">{formatCurrency(lista.precio_numero)}</p></div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-brand-50 rounded-xl">
                  <Users className="w-5 h-5 text-brand-600" />
                  <div><p className="text-sm text-gray-500">Vendidos</p>
                    <p className="font-bold text-gray-900">{numerosVendidos} / {totalNumeros}</p></div>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex justify-between mb-1 text-xs text-gray-500">
                  <span>Progreso</span><span>{progreso}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-brand-500 h-2 rounded-full transition-all" style={{ width: `${progreso}%` }} />
                </div>
              </div>
            </Card>

            {lista.fecha_sorteo && (
              <Card>
                <p className="text-sm text-gray-500 mb-1">Fecha del sorteo</p>
                <p className="text-xl font-bold text-gray-900">{formatDate(lista.fecha_sorteo)}</p>
              </Card>
            )}

            {isOwner && (
              <Card>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Acciones</h3>
                <div className="space-y-3">
                  {lista.estado === 'pendiente' && (
                    <Button onClick={handleAprobarLista} isLoading={isAprobando} className="w-full">
                      Aprobar y publicar
                    </Button>
                  )}
                  <Link href={`/listas/${listaId}/editar`}>
                    <Button variant="outline" className="w-full">
                      <Edit className="w-4 h-4 mr-2" />Editar lista
                    </Button>
                  </Link>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Compra Modal */}
      {showCompraForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowCompraForm(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Completar compra</h2>
              <button onClick={() => setShowCompraForm(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="mb-4 bg-brand-50 border border-brand-100 rounded-xl p-3">
              <p className="text-sm font-medium text-gray-600">{selectedNumbers.length} número(s) seleccionado(s)</p>
              <p className="text-xl font-bold text-brand-700">{formatCurrency(selectedNumbers.length * lista.precio_numero)}</p>
            </div>

            <form onSubmit={handleComprar} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre completo</label>
                <input type="text" value={compradorNombre} onChange={e => setCompradorNombre(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={compradorEmail} onChange={e => setCompradorEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono (opcional)</label>
                <input type="text" value={compradorPhone} onChange={e => setCompradorPhone(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Método de pago</label>
                <select value={metodoPago} onChange={e => setMetodoPago(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" required>
                  <option value="">Seleccionar...</option>
                  <option value="transferencia">Transferencia bancaria</option>
                  <option value="efectivo">Efectivo</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
              <Button type="submit" isLoading={isComprando} className="w-full">
                Confirmar compra
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
