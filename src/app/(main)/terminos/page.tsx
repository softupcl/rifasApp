'use client'

import { motion } from 'framer-motion'

export default function TerminosPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] p-8 sm:p-12 shadow-xl border border-gray-100"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-8 text-center">
            Términos y Condiciones
          </h1>

          <div className="space-y-8 text-slate-600 leading-relaxed">
            <p className="text-sm text-slate-400">
              <strong>Última actualización:</strong> {new Date().toLocaleDateString()}
            </p>
            
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">1. Aceptación de los Términos</h2>
              <p>
                Al acceder y utilizar Rifas App, aceptas estar sujeto a estos Términos y Condiciones. Si no estás de acuerdo con alguna parte de estos términos, no podrás utilizar nuestros servicios.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">2. Descripción del Servicio</h2>
              <p>
                Rifas App es una plataforma que permite a los usuarios crear, organizar y participar en rifas y campañas de recaudación de fondos. Nosotros proporcionamos la infraestructura tecnológica, pero no somos responsables directos de los premios ofrecidos por los organizadores.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">3. Obligaciones de los Organizadores</h2>
              <p>
                Los usuarios que organizan rifas deben proporcionar información veraz sobre los premios, causas (en caso de existir) y fechas de sorteo. Se comprometen a entregar el premio al ganador legítimo resultante del sorteo automático y auditable generado en nuestra plataforma.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">4. Obligaciones de los Participantes</h2>
              <p>
                Los participantes deben realizar el pago correspondiente por los números seleccionados y seguir las instrucciones de verificación. La compra de boletos es definitiva y no está sujeta a reembolsos, excepto en casos donde la rifa sea cancelada por el organizador antes de la realización del sorteo.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">5. Responsabilidad</h2>
              <p>
                Rifas App actúa como un intermediario tecnológico. No asumimos la responsabilidad por el incumplimiento de los organizadores en la entrega de premios, aunque nos reservamos el derecho de suspender permanentemente las cuentas que incurran en prácticas fraudulentas o maliciosas.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">6. Modificaciones</h2>
              <p>
                Nos reservamos el derecho de modificar o reemplazar estos términos en cualquier momento. Los cambios significativos serán notificados a través de la plataforma o por correo electrónico.
              </p>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
