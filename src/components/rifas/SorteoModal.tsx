'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Modal, ModalFooter } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import confetti from 'canvas-confetti'

interface SorteoModalProps {
  isOpen: boolean
  onClose: () => void
  rifaId: string
  numerosDisponibles: number[]
  onSorteoComplete?: (ganador: number) => void
}

export function SorteoModal({
  isOpen,
  onClose,
  rifaId,
  numerosDisponibles,
  onSorteoComplete,
}: SorteoModalProps) {
  const [isDrawing, setIsDrawing] = useState(false)
  const [resultado, setResultado] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleRealizarSorteo = async () => {
    if (numerosDisponibles.length === 0) {
      return
    }

    setIsDrawing(true)

    await new Promise((resolve) => setTimeout(resolve, 3000))

    const numeroAleatorio = numerosDisponibles[Math.floor(Math.random() * numerosDisponibles.length)]

    setIsDrawing(false)
    setResultado(numeroAleatorio)

    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
    })

    setIsLoading(true)
    try {
      const response = await fetch(`/api/rifas/${rifaId}/sorteo`, {
        method: 'POST',
      })

      if (!response.ok) throw new Error('Error en el sorteo')

      onSorteoComplete?.(numeroAleatorio)
    } catch (error) {
      console.error('Error realizando sorteo:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setResultado(null)
    setIsDrawing(false)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Realizar Sorteo" size="md">
      <div className="py-6">
        {isDrawing ? (
          <div className="flex flex-col items-center">
            <div className="relative w-40 h-40 mb-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border-8 border-brand-200 border-t-brand-500"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl">🎰</span>
              </div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Seleccionando ganador...
            </h3>
            <p className="text-gray-500">
              entre {numerosDisponibles.length} números
            </p>
          </div>
        ) : resultado !== null ? (
          <div className="flex flex-col items-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="w-32 h-32 bg-gradient-to-br from-gold-400 to-gold-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-gold-400/50"
            >
              <span className="text-6xl font-bold text-white">{resultado}</span>
            </motion.div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              ¡Número ganador!
            </h3>
            <p className="text-gray-500 text-lg">
              ¡Felicidades al número <strong className="text-brand-600">{resultado}</strong>!
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 bg-brand-100 rounded-full flex items-center justify-center mb-6">
              <span className="text-5xl">🎲</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              ¿Listo para el sorteo?
            </h3>
            <p className="text-gray-500 text-center mb-4">
              Se seleccionará un número aleatorio de entre los {numerosDisponibles.length} números vendidos.
            </p>
          </div>
        )}
      </div>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose}>
          {resultado !== null ? 'Cerrar' : 'Cancelar'}
        </Button>
        {resultado === null && (
          <Button
            onClick={handleRealizarSorteo}
            isLoading={isDrawing}
            disabled={numerosDisponibles.length === 0}
          >
            {isDrawing ? 'Sorteando...' : 'Realizar sorteo'}
          </Button>
        )}
      </ModalFooter>
    </Modal>
  )
}