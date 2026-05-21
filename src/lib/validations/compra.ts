import { z } from 'zod'

export const comprarNumerosSchema = z.object({
  rifa_id: z.string().uuid('ID de rifa inválido').optional(),
  lista_id: z.string().uuid('ID de lista inválido').optional(),
  numeros: z.array(z.number().int().positive('Los números deben ser positivos')).min(1, 'Selecciona al menos un número'),
  comprador_nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
  comprador_email: z.string().email('Email inválido'),
  comprador_phone: z.string().max(20).optional(),
  metodo_pago: z.enum(['transferencia', 'efectivo', 'otro'], {
    required_error: 'Selecciona un método de pago',
  }),
})

export type ComprarNumerosInput = z.infer<typeof comprarNumerosSchema>