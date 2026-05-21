'use client'

import { motion } from 'framer-motion'

export default function PrivacidadPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] p-8 sm:p-12 shadow-xl border border-gray-100"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-8 text-center">
            Política de Privacidad
          </h1>

          <div className="space-y-8 text-slate-600 leading-relaxed">
            <p className="text-sm text-slate-400">
              <strong>Última actualización:</strong> {new Date().toLocaleDateString()}
            </p>
            
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">1. Información que recopilamos</h2>
              <p>
                Recopilamos la información que nos proporcionas directamente, como tu nombre completo, dirección de correo electrónico, contraseña, y datos de facturación o pago cuando te registras para crear una cuenta o participas en una rifa o campaña de recaudación.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">2. Uso de la información</h2>
              <p>
                Utilizamos tu información para operar, mantener y mejorar nuestros servicios, procesar transacciones seguras, prevenir el fraude y enviarte notificaciones relacionadas con las rifas en las que participas (como comprobantes de pago y resultados oficiales de sorteos).
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">3. Protección de datos</h2>
              <p>
                Implementamos medidas de seguridad técnicas y organizativas rigurosas para proteger tu información personal contra el acceso no autorizado, la alteración, divulgación o destrucción. Todas las transacciones de pago están encriptadas bajo los más altos estándares de la industria.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">4. Compartir información</h2>
              <p>
                <strong>No vendemos ni comercializamos tu información personal a terceros.</strong> Solo compartimos la información estrictamente necesaria con los organizadores de las rifas en las que participas (como tu nombre y correo para que puedan confirmar el pago y coordinar la entrega del premio).
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">5. Tus derechos</h2>
              <p>
                Tienes derecho a acceder, corregir, actualizar o eliminar tu información personal en cualquier momento. También puedes darte de baja de nuestras comunicaciones promocionales. Para ejercer estos derechos, por favor contáctanos a través de nuestro correo de soporte o desde la configuración de tu perfil.
              </p>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
