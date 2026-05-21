import { z } from 'zod'

const premioSchema = z.object({
  titulo: z.string().min(1, 'El título del premio es requerido').max(200, 'Máximo 200 caracteres'),
})

export const createRifaSchema = z.object({
  titulo: z.string().min(5, 'El título debe tener al menos 5 caracteres').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string().max(1000, 'Máximo 1000 caracteres').optional(),
  imagen_url: z.string().url('URL inválida').optional().or(z.literal('')),
  precio_numero: z.number().positive('El precio debe ser mayor a 0'),
  total_numeros: z.number().int().min(1, 'Mínimo 1 número').max(10000, 'Máximo 10,000 números'),
  fecha_sorteo: z.string().optional().or(z.literal('')),
  premios: z.array(premioSchema).max(20, 'Máximo 20 premios').optional().default([]),
  notas: z.string().max(500, 'Máximo 500 caracteres').optional(),
})

export const updateRifaSchema = z.object({
  titulo: z.string().min(5).max(100).optional(),
  descripcion: z.string().max(1000).optional(),
  imagen_url: z.string().url().optional().or(z.literal('')),
  precio_numero: z.number().positive().optional(),
  fecha_sorteo: z.string().datetime().optional().nullable(),
  premios: z.array(premioSchema).max(20).optional(),
  notas: z.string().max(500).optional(),
  estado: z.enum(['borrador', 'pendiente', 'activa', 'vendida', 'sorteada', 'cancelada']).optional(),
})

export type CreateRifaInput = z.infer<typeof createRifaSchema>
export type UpdateRifaInput = z.infer<typeof updateRifaSchema>
export type PremioInput = z.infer<typeof premioSchema>