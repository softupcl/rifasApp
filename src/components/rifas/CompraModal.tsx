'use client'

import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { comprarNumerosSchema, type ComprarNumerosInput } from '@/lib/validations/compra'
import { Modal, ModalFooter } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { formatCurrency } from '@/lib/utils/format'
import toast from 'react-hot-toast'
import confetti from 'canvas-confetti'
import { ArrowLeft, CheckCircle2, ShieldCheck, Timer } from 'lucide-react'

interface CompraModalProps {
  isOpen: boolean
  onClose: () => void
  rifaId: string
  numeros: number[]
  precioPorNumero: number
  onCompraSuccess?: () => void
}

export function CompraModal({
  isOpen,
  onClose,
  rifaId,
  numeros,
  precioPorNumero,
  onCompraSuccess,
}: CompraModalProps) {
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState<'form' | 'otp'>('form')
  const [verificationId, setVerificationId] = useState<string>('')
  const [otpCode, setOtpCode] = useState<string>('')
  const [resendTimer, setResendTimer] = useState<number>(0)

  const totalAmount = numeros.length * precioPorNumero

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
    control,
  } = useForm<ComprarNumerosInput>({
    resolver: zodResolver(comprarNumerosSchema),
    defaultValues: {
      rifa_id: rifaId,
      numeros,
      comprador_nombre: user?.profile?.full_name || '',
      comprador_email: user?.email || '',
      metodo_pago: undefined,
    },
  })

  // Timer countdown logic
  useEffect(() => {
    if (resendTimer > 0) {
      const interval = setInterval(() => {
        setResendTimer((prev) => prev - 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [resendTimer])

  // Reset form values when modal opens or props change
  useEffect(() => {
    if (isOpen) {
      reset({
        rifa_id: rifaId,
        numeros,
        comprador_nombre: user?.profile?.full_name || '',
        comprador_email: user?.email || '',
        metodo_pago: undefined,
      })
      setStep('form')
      setOtpCode('')
      setVerificationId('')
      setResendTimer(0)
    }
  }, [isOpen, rifaId, numeros, user, reset])

  const emailValue = watch('comprador_email')
  const nameValue = watch('comprador_nombre')

  // Step 1: Submit data to request validation code (OTP)
  const onSubmitForm = async (data: ComprarNumerosInput) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/numeros/enviar-codigo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const res = await response.json()
      if (!response.ok) {
        throw new Error(res.error || 'Error al enviar el código de verificación')
      }

      setVerificationId(res.verification_id)
      setStep('otp')
      setResendTimer(60)
      toast.success('Te hemos enviado un código de verificación a tu correo.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al procesar la reserva')
    } finally {
      setIsLoading(false)
    }
  }

  // Step 2: Confirm OTP and finalize the purchase
  const handleConfirmOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!otpCode || otpCode.length !== 6) {
      toast.error('Por favor ingresa el código de 6 dígitos')
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/numeros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verification_id: verificationId,
          verification_code: otpCode,
        }),
      })

      const res = await response.json()
      if (!response.ok) {
        throw new Error(res.error || 'Código de verificación incorrecto o expirado')
      }

      // Trigger beautiful canvas-confetti
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#4f46e5', '#d946ef', '#10b981', '#f59e0b']
      })

      toast.success(`¡Excelente! Tus ${numeros.length} número(s) han sido reservados.`)
      onCompraSuccess?.()
      onClose()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al validar el código')
    } finally {
      setIsLoading(false)
    }
  }

  // Resend OTP code action
  const handleResendCode = async () => {
    if (resendTimer > 0) return
    setIsLoading(true)
    try {
      const data = watch()
      const response = await fetch('/api/numeros/enviar-codigo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const res = await response.json()
      if (!response.ok) {
        throw new Error(res.error || 'Error al enviar código')
      }

      setVerificationId(res.verification_id)
      setResendTimer(60)
      toast.success('Se ha enviado un nuevo código a tu correo.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al reenviar código')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={step === 'form' ? 'Completar compra' : 'Verificar tu compra'}
      size="md"
    >
      {/* Selection Summary Header */}
      <div className="mb-6 bg-gradient-to-br from-brand-50 to-purple-50 border border-brand-100 rounded-2xl p-5 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm font-medium text-gray-600">Números seleccionados</span>
          <span className="px-3 py-1 font-bold text-brand-700 bg-brand-100/70 rounded-full text-sm">
            {numeros.map(n => `#${n}`).join(', ')}
          </span>
        </div>
        <div className="flex justify-between items-center mb-3 border-t border-brand-100/50 pt-2">
          <span className="text-sm font-medium text-gray-600">Cantidad</span>
          <span className="font-semibold text-gray-900">{numeros.length} número(s)</span>
        </div>
        <div className="flex justify-between items-center border-t border-brand-100/50 pt-3">
          <span className="text-sm font-medium text-gray-600">Total a pagar</span>
          <span className="text-2xl font-extrabold bg-gradient-to-r from-brand-600 to-purple-600 bg-clip-text text-transparent">
            {formatCurrency(totalAmount)}
          </span>
        </div>
      </div>

      {step === 'form' ? (
        // STEP 1: Details Form
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
          <Input
            label="Nombre completo"
            placeholder="Tu nombre"
            error={errors.comprador_nombre?.message}
            {...register('comprador_nombre')}
          />

          <Input
            label="Correo electrónico"
            type="email"
            placeholder="tu@email.com"
            error={errors.comprador_email?.message}
            {...register('comprador_email')}
          />

          <Input
            label="Teléfono móvil (opcional)"
            type="tel"
            placeholder="+56 9 1234 5678"
            error={errors.comprador_phone?.message}
            {...register('comprador_phone')}
          />

          <Controller
            control={control}
            name="metodo_pago"
            render={({ field }) => (
              <Select
                label="Método de pago"
                placeholder="Selecciona un método"
                value={field.value || ''}
                onChange={field.onChange}
                options={[
                  { value: 'transferencia', label: 'Transferencia bancaria' },
                  { value: 'efectivo', label: 'Efectivo' },
                  { value: 'otro', label: 'Otro método' },
                ]}
                error={errors.metodo_pago?.message}
              />
            )}
          />

          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex gap-3 items-start">
            <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-relaxed">
              <strong>Validación por correo:</strong> Para oficializar tu reserva, enviaremos un código de seguridad de 6 dígitos a tu email. Tendrás 15 minutos para realizar la transferencia bancaria y subir el comprobante.
            </p>
          </div>

          <ModalFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isLoading}>
              Enviar código de validación
            </Button>
          </ModalFooter>
        </form>
      ) : (
        // STEP 2: OTP Verification Form
        <form onSubmit={handleConfirmOtp} className="space-y-6">
          <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 flex gap-3 items-start">
            <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
            <div className="text-xs text-brand-900 leading-relaxed">
              <p className="font-semibold mb-1">¡Código enviado con éxito!</p>
              <p>
                Hemos enviado un código a <strong>{emailValue}</strong>. Ingrésalo a continuación para confirmar la identidad y finalizar tu reserva.
              </p>
            </div>
          </div>

          {/* Premium OTP Input */}
          <div className="flex flex-col items-center justify-center space-y-3 py-2">
            <label className="text-sm font-semibold text-gray-700">Ingresa el código de 6 dígitos</label>
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '')
                setOtpCode(value)
              }}
              placeholder="000000"
              className="tracking-[0.8em] text-center font-mono text-3xl font-extrabold text-brand-700 bg-brand-50/50 border-2 border-dashed border-brand-300 focus:border-brand-500 focus:ring-0 focus:outline-none rounded-2xl p-4 w-72 transition-all shadow-sm"
              autoFocus
            />
          </div>

          {/* Resend and timer options */}
          <div className="flex justify-between items-center text-xs text-gray-500 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={() => setStep('form')}
              className="flex items-center gap-1.5 font-medium text-brand-600 hover:text-brand-700 hover:underline transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Modificar datos
            </button>

            {resendTimer > 0 ? (
              <span className="flex items-center gap-1 text-gray-400 font-mono">
                <Timer className="w-3.5 h-3.5 animate-pulse" /> Reenviar en {resendTimer}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResendCode}
                className="font-semibold text-brand-600 hover:text-brand-700 hover:underline transition-colors"
              >
                Reenviar código
              </button>
            )}
          </div>

          <ModalFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              isLoading={isLoading}
              disabled={otpCode.length !== 6}
            >
              Confirmar y reservar números
            </Button>
          </ModalFooter>
        </form>
      )}
    </Modal>
  )
}