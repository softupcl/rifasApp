import { z } from 'zod'

const premioSchema = z.object({
  titulo: z.string().max(200, 'Máximo 200 caracteres'),
})

export const datosPdfSchema = z.object({
  nombre_organizador: z.string().max(200, 'Máximo 200 caracteres').optional().default(''),
  telefono: z.string().max(50, 'Máximo 50 caracteres').optional().default(''),
  premios: z.array(premioSchema).max(20, 'Máximo 20 premios').optional().default([]),
  datos_adicionales: z.string().max(1000, 'Máximo 1000 caracteres').optional().default(''),
})

export const createListaSchema = z.object({
  titulo: z.string().min(5, 'El título debe tener al menos 5 caracteres').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string().max(1000, 'Máximo 1000 caracteres').optional(),
  imagen_url: z.string().url('URL inválida').optional().or(z.literal('')),
  precio_numero: z.number().positive('El precio debe ser mayor a 0'),
  numeros_por_lista: z.number().int().min(1, 'Mínimo 1 número').max(1000, 'Máximo 1000 números'),
  total_listas: z.number().int().min(1, 'Mínimo 1 lista').max(500, 'Máximo 500 listas'),
  fecha_sorteo: z.string().optional().or(z.literal('')),
  premio: z.string().max(500, 'Máximo 500 caracteres').optional(),
  modo_venta: z.enum(['digital', 'fisica', 'ambos']).optional().default('digital'),
  datos_pdf: datosPdfSchema.optional().default({
    nombre_organizador: '',
    telefono: '',
    premios: [],
    datos_adicionales: '',
  }),
})

export const updateListaSchema = z.object({
  titulo: z.string().min(5).max(100).optional(),
  descripcion: z.string().max(1000).optional(),
  imagen_url: z.string().url().optional().or(z.literal('')),
  precio_numero: z.number().positive().optional(),
  numeros_por_lista: z.number().int().min(1).max(1000).optional(),
  total_listas: z.number().int().min(1).max(500).optional(),
  fecha_sorteo: z.string().optional().nullable().or(z.literal('')),
  premio: z.string().max(500).optional(),
  modo_venta: z.enum(['digital', 'fisica', 'ambos']).optional(),
  datos_pdf: datosPdfSchema.optional(),
  url_pdf: z.string().url().optional().nullable(),
  estado: z.enum(['borrador', 'pendiente', 'activa', 'sorteada', 'cancelada']).optional(),
})

export type CreateListaInput = z.infer<typeof createListaSchema>
export type UpdateListaInput = z.infer<typeof updateListaSchema>
export type DatosPdf = z.infer<typeof datosPdfSchema>