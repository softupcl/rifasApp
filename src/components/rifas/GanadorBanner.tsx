'use client'

import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import { X, Gift } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface GanadorBannerProps {
  isVisible: boolean
  numeroGanador: number
  nombreGanador?: string
  onClose: () => void
  className?: string
}

export function GanadorBanner({
  isVisible,
  numeroGanador,
  nombreGanador,
  onClose,
  className,
}: GanadorBannerProps) {
  useEffect(() => {
    if (isVisible) {
      const duration = 5 * 1000
      const animationEnd = Date.now() + duration
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 }

      const randomInRange = (min: number, max: number) =>
        Math.random() * (max - min) + min

      const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now()

        if (timeLeft <= 0) {
          return clearInterval(interval)
        }

        const particleCount = 50 * (timeLeft / duration)

        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        })
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        })
      }, 250)

      return () => clearInterval(interval)
    }
  }, [isVisible])

  if (!isVisible) return null

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in',
        className
      )}
    >
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center relative overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>

        <div className="relative z-10">
          <div className="w-24 h-24 bg-gradient-to-br from-gold-400 to-gold-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-gold-400/50 animate-pulse">
            <Gift className="w-12 h-12 text-white" />
          </div>

          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            ¡Tenemos un ganador!
          </h2>

          <div className="bg-gradient-to-r from-brand-500 to-accent-500 text-white rounded-2xl p-6 mb-4">
            <p className="text-sm opacity-80 mb-1">Número ganador</p>
            <p className="text-6xl font-bold">{numeroGanador}</p>
          </div>

          {nombreGanador && (
            <p className="text-gray-600">
              Felicitaciones a <strong className="text-brand-600">{nombreGanador}</strong>
            </p>
          )}

          <button
            onClick={onClose}
            className="mt-6 px-8 py-3 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-colors"
          >
            Celebrar
          </button>
        </div>

        <div className="absolute -top-10 -left-10 w-40 h-40 bg-brand-200 rounded-full opacity-20" />
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-accent-200 rounded-full opacity-20" />
      </div>
    </div>
  )
}