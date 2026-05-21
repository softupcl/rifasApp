'use client'

import { motion } from 'framer-motion'
import { Heart, Shield, Users } from 'lucide-react'

export default function QuienesSomosPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] p-8 sm:p-12 shadow-xl border border-gray-100"
        >
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-4">
              Quiénes <span className="text-brand-600">Somos</span>
            </h1>
            <p className="text-lg text-slate-500">
              Transformando la manera en que recaudamos fondos y generamos ingresos.
            </p>
          </div>

          <div className="space-y-8 text-slate-600 leading-relaxed text-lg">
            <p>
              En <strong className="text-slate-900">Rifas App</strong>, creemos que la tecnología debe ser un puente para ayudar a los demás y empoderar a las personas. Nacimos con la visión de crear una plataforma 100% segura, transparente y accesible para organizar rifas, sorteos y campañas de recaudación de fondos.
            </p>

            <div className="grid sm:grid-cols-3 gap-8 py-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-brand-600" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">Transparencia</h3>
                <p className="text-sm text-slate-500">Sorteos automatizados y auditables para total confianza.</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-accent-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-accent-600" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">Impacto Social</h3>
                <p className="text-sm text-slate-500">Facilitamos la recolección de fondos para causas benéficas.</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-success-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-success-600" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">Comunidad</h3>
                <p className="text-sm text-slate-500">Conectamos organizadores con personas dispuestas a apoyar.</p>
              </div>
            </div>

            <p>
              Ya sea que estés buscando una forma de apoyar una causa social, cubrir gastos médicos de un ser querido, financiar un proyecto o simplemente generar ingresos extra, nuestra plataforma te brinda las herramientas necesarias para lanzar tu campaña en minutos sin complicaciones técnicas.
            </p>
            <p>
              Nuestro compromiso es mantener una plataforma innovadora donde la confianza de nuestros usuarios sea el pilar fundamental.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
