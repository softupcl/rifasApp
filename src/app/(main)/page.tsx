'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { RifaCard } from '@/components/rifas/RifaCard'
import { ListaCard } from '@/components/listas/ListaCard'
import { PageLoader } from '@/components/ui/Spinner'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Ticket, Search, HandCoins, ArrowRight, Mail, Phone, Clock, Sparkles, Heart } from 'lucide-react'
import type { Banner, Rifa, ListaRifa } from '@/types/app'

interface RifaItem {
  tipo: 'rifa'
  data: Rifa
}

interface ListaItem {
  tipo: 'lista'
  data: ListaRifa
}

type ItemDestacado = RifaItem | ListaItem

export default function HomePage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [itemsDestacados, setItemsDestacados] = useState<ItemDestacado[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [contactForm, setContactForm] = useState({ nombre: '', email: '', mensaje: '' })
  const [sending, setSending] = useState(false)

  const fetchBanners = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('banners')
      .select('*')
      .eq('activo', true)
      .order('orden', { ascending: true })

    if (data) setBanners(data)
  }, [])

  const fetchItemsDestacados = useCallback(async () => {
    const supabase = createClient()

    const [rifasRes, listasRes] = await Promise.all([
      supabase
        .from('rifas')
        .select('*, profiles!rifas_organizador_id_fkey(full_name), numeros_rifa(estado)')
        .eq('estado', 'activa')
        .order('created_at', { ascending: false })
        .limit(6),
      supabase
        .from('listas_rifas')
        .select('*, profiles!listas_rifas_organizador_id_fkey(full_name), numeros_lista(estado)')
        .eq('estado', 'activa')
        .order('created_at', { ascending: false })
        .limit(6),
    ])

    const items: ItemDestacado[] = [
      ...(rifasRes.data || []).map((r: Rifa) => ({ tipo: 'rifa' as const, data: r })),
      ...(listasRes.data || []).map((l: ListaRifa) => ({ tipo: 'lista' as const, data: l })),
    ]

    items.sort((a, b) =>
      new Date(b.data.created_at).getTime() - new Date(a.data.created_at).getTime()
    )

    setItemsDestacados(items.slice(0, 6))
  }, [])

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      await Promise.all([fetchBanners(), fetchItemsDestacados()])
      setIsLoading(false)
    }
    loadData()
  }, [fetchBanners, fetchItemsDestacados])

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    await new Promise(r => setTimeout(r, 1000))
    toast.success('Mensaje enviado. Te contactaremos pronto.')
    setContactForm({ nombre: '', email: '', mensaje: '' })
    setSending(false)
  }

  if (isLoading) return <PageLoader />

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-slate-950">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 w-full h-full">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3] 
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/4 -left-1/4 w-[800px] h-[800px] bg-brand-600/30 rounded-full blur-[120px]" 
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.5, 1],
              opacity: [0.2, 0.4, 0.2] 
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute -bottom-1/4 -right-1/4 w-[800px] h-[800px] bg-accent-600/30 rounded-full blur-[120px]" 
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            {/* Texto Hero */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-center lg:text-left"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8"
              >
                <Sparkles className="w-4 h-4 text-accent-400" />
                <span className="text-sm font-medium text-white/90">Recauda fondos o genera ingresos</span>
              </motion.div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white tracking-tight mb-6 leading-tight">
                Crea rifas <br className="hidden lg:block"/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-accent-400">
                  exitosas en minutos
                </span>
              </h1>
              
              <p className="text-lg sm:text-xl text-white/70 mb-10 max-w-xl mx-auto lg:mx-0 font-light">
                La plataforma más segura y transparente para organizar rifas. Ya sea para apoyar una causa social o para generar ingresos extra, nosotros te damos las herramientas.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link href="#rifas">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-slate-900 font-bold rounded-2xl hover:bg-gray-50 transition-colors shadow-[0_0_40px_rgba(255,255,255,0.3)]"
                  >
                    Explorar Rifas
                    <ArrowRight className="w-5 h-5" />
                  </motion.button>
                </Link>
                <Link href="/register">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-white/10 text-white font-bold rounded-2xl border border-white/20 backdrop-blur-md hover:bg-white/20 transition-colors"
                  >
                    Crear mi propia rifa
                  </motion.button>
                </Link>
              </div>
            </motion.div>

            {/* Elemento visual Hero (Glassmorphism Card) */}
            <motion.div 
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
              className="relative hidden lg:block"
            >
              <div className="relative w-full max-w-md mx-auto aspect-square">
                {/* Floating Elements */}
                <motion.div 
                  animate={{ y: [-10, 10, -10] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-8 -right-8 w-24 h-24 bg-gradient-to-br from-brand-400 to-brand-600 rounded-2xl shadow-2xl rotate-12 backdrop-blur-xl border border-white/20 z-0 flex items-center justify-center"
                >
                  <Ticket className="w-10 h-10 text-white opacity-80" />
                </motion.div>
                <motion.div 
                  animate={{ y: [10, -10, 10] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -bottom-8 -left-8 w-32 h-32 bg-gradient-to-br from-accent-400 to-accent-600 rounded-full shadow-2xl backdrop-blur-xl border border-white/20 z-0 flex items-center justify-center"
                >
                  <Heart className="w-12 h-12 text-white opacity-80" />
                </motion.div>
                
                {/* Main Card */}
                <div className="absolute inset-0 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2rem] p-8 flex flex-col justify-between shadow-2xl z-10">
                  <div className="flex justify-between items-start">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center border border-white/10">
                      <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <span className="px-4 py-2 bg-success-500/20 text-success-400 border border-success-500/30 rounded-full text-sm font-medium">
                      Verificado
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="text-3xl font-bold text-white mb-2">Rifa Exitosa</h3>
                    <p className="text-white/60 mb-6">Pagos directos y seguros</p>
                    
                    <div className="space-y-4">
                      <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: "85%" }}
                          transition={{ duration: 1.5, delay: 1 }}
                          className="h-full bg-gradient-to-r from-brand-400 to-accent-400"
                        />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-white/60">Meta: $50,000</span>
                        <span className="text-white font-medium">85% Recaudado</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Bottom Curve */}
        <div className="absolute bottom-0 left-0 right-0 h-24 sm:h-32 bg-gray-50 [clip-path:polygon(100%_100%,0_100%,0_100%,100%_0)]" />
      </section>

      {/* Active Rifas Section */}
      <section id="rifas" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
              Rifas <span className="text-brand-600">Destacadas</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Participa en rifas increíbles, apoya causas sociales o simplemente aprovecha la oportunidad de ganar grandes premios.
            </p>
          </motion.div>

          {itemsDestacados.length > 0 ? (
            <motion.div 
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                  transition: { staggerChildren: 0.1 }
                }
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {itemsDestacados.map((item) => (
                <motion.div 
                  key={item.data.id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    show: { opacity: 1, y: 0 }
                  }}
                >
                  {item.tipo === 'rifa' ? (
                    <RifaCard rifa={item.data} showOrganizador />
                  ) : (
                    <ListaCard lista={item.data} showOrganizador />
                  )}
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-xl overflow-hidden max-w-3xl mx-auto"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-500 to-accent-500" />
              <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Ticket className="w-10 h-10 text-brand-500" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3">
                Aún no hay rifas disponibles
              </h3>
              <p className="text-slate-500 mb-8 max-w-md mx-auto">
                Sé el primero en crear una rifa. Empieza a recaudar fondos o generar ingresos hoy mismo.
              </p>
              <Link href="/register">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-2 px-8 py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-lg"
                >
                  <Sparkles className="w-5 h-5 text-accent-400" />
                  Crear mi primera rifa
                </motion.button>
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      {/* Bento Grid "How it works" */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
              ¿Cómo <span className="text-accent-500">funciona?</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Organizar y participar en rifas es seguro, ético y 100% transparente.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 max-w-5xl mx-auto">
            {/* Step 1 - Large */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="md:col-span-8 bg-gradient-to-br from-brand-50 to-brand-100/50 rounded-3xl p-8 sm:p-10 border border-brand-100 hover:shadow-xl transition-shadow relative overflow-hidden group"
            >
              <div className="absolute right-0 top-0 w-64 h-64 bg-brand-200/50 rounded-full blur-3xl -mr-20 -mt-20 transition-transform group-hover:scale-110" />
              <div className="relative z-10">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 text-brand-600">
                  <Search className="w-7 h-7" />
                </div>
                <div className="inline-block px-3 py-1 bg-brand-600 text-white text-xs font-bold rounded-full mb-4">Paso 1</div>
                <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">Crea o Participa</h3>
                <p className="text-slate-600 text-lg max-w-md">
                  Organiza tu propia rifa para alcanzar tus metas financieras o benéficas, o explora las rifas activas para ganar premios increíbles.
                </p>
              </div>
            </motion.div>

            {/* Step 2 - Small */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="md:col-span-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-3xl p-8 border border-slate-200 hover:shadow-xl transition-shadow relative overflow-hidden group"
            >
              <div className="absolute right-0 bottom-0 w-40 h-40 bg-accent-200/30 rounded-full blur-2xl -mr-10 -mb-10 transition-transform group-hover:scale-110" />
              <div className="relative z-10 h-full flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 text-slate-700">
                    <HandCoins className="w-6 h-6" />
                  </div>
                  <div className="inline-block px-3 py-1 bg-slate-800 text-white text-xs font-bold rounded-full mb-4">Paso 2</div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Vende y Paga Seguro</h3>
                  <p className="text-slate-600">
                    Garantizamos un proceso transparente. Los organizadores reciben sus pagos, y los usuarios compran con total seguridad.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Step 3 - Full Width */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="md:col-span-12 bg-slate-900 rounded-3xl p-8 sm:p-10 border border-slate-800 shadow-2xl relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-[url('/noise.png')] opacity-5 mix-blend-overlay" />
              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8">
                <div className="flex-1">
                  <div className="inline-block px-3 py-1 bg-accent-500 text-white text-xs font-bold rounded-full mb-4">Paso 3</div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">Sorteos Automáticos</h3>
                  <p className="text-slate-400 text-lg max-w-xl">
                    Realizamos sorteos automáticos y auditables para garantizar que cada ganador sea elegido de forma 100% justa y al instante.
                  </p>
                </div>
                <div className="w-24 h-24 bg-white/10 border border-white/20 rounded-full flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-[0_0_30px_rgba(249,115,22,0.3)]">
                  <span className="text-4xl">🏆</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 relative overflow-hidden bg-slate-950">
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-600/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent-600/20 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-5 gap-12 lg:gap-16 items-center">
            
            <div className="lg:col-span-2">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-6">
                  ¿Necesitas <br/>ayuda?
                </h2>
                <p className="text-lg text-white/70 mb-10">
                  Si tienes dudas sobre cómo organizar tu próxima rifa o cómo participar, escríbenos y te asesoraremos pronto.
                </p>

                <div className="space-y-6">
                  <div className="flex items-center gap-4 group">
                    <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-brand-500/20 group-hover:border-brand-500/30 transition-colors">
                      <Mail className="w-5 h-5 text-white/80 group-hover:text-brand-400" />
                    </div>
                    <div>
                      <p className="text-white/50 text-sm font-medium">Email</p>
                      <p className="text-white font-medium">contacto@rifasapp.com</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 group">
                    <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-accent-500/20 group-hover:border-accent-500/30 transition-colors">
                      <Phone className="w-5 h-5 text-white/80 group-hover:text-accent-400" />
                    </div>
                    <div>
                      <p className="text-white/50 text-sm font-medium">Teléfono</p>
                      <p className="text-white font-medium">+52 123 456 7890</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 group">
                    <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-success-500/20 group-hover:border-success-500/30 transition-colors">
                      <Clock className="w-5 h-5 text-white/80 group-hover:text-success-400" />
                    </div>
                    <div>
                      <p className="text-white/50 text-sm font-medium">Horario</p>
                      <p className="text-white font-medium">Lun a Vie: 9:00 - 18:00</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-3">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 sm:p-10 shadow-2xl relative"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-[2rem] pointer-events-none" />
                
                <h3 className="text-2xl font-bold text-white mb-8 relative z-10">Envíanos un mensaje</h3>

                <form onSubmit={handleContactSubmit} className="space-y-5 relative z-10">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Nombre</label>
                      <input
                        type="text"
                        required
                        value={contactForm.nombre}
                        onChange={(e) => setContactForm(prev => ({ ...prev, nombre: e.target.value }))}
                        className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all hover:bg-white/10"
                        placeholder="Tu nombre completo"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">Email</label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all hover:bg-white/10"
                        placeholder="tu@email.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white/70 mb-2">Mensaje</label>
                    <textarea
                      required
                      rows={4}
                      value={contactForm.mensaje}
                      onChange={(e) => setContactForm(prev => ({ ...prev, mensaje: e.target.value }))}
                      className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all resize-none hover:bg-white/10"
                      placeholder="¿En qué podemos ayudarte a crear tu rifa?"
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={sending}
                    className="w-full py-4 bg-gradient-to-r from-brand-500 to-accent-500 text-white font-bold rounded-xl hover:shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-white/10"
                  >
                    {sending ? 'Enviando...' : 'Enviar mensaje'}
                  </motion.button>
                </form>
              </motion.div>
            </div>
            
          </div>
        </div>
      </section>
    </div>
  )
}