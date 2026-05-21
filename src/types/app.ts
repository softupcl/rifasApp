import { Database } from './database'

export type Rifa = Database['public']['Tables']['rifas']['Row']
export type RifaInsert = Database['public']['Tables']['rifas']['Insert']
export type RifaUpdate = Database['public']['Tables']['rifas']['Update']

export type ListaRifa = Database['public']['Tables']['listas_rifas']['Row']
export type ListaRifaInsert = Database['public']['Tables']['listas_rifas']['Insert']

export type NumeroRifa = Database['public']['Tables']['numeros_rifa']['Row']
export type NumeroLista = Database['public']['Tables']['numeros_lista']['Row']

export type Compra = Database['public']['Tables']['compras']['Row']
export type CompraInsert = Database['public']['Tables']['compras']['Insert']

export type Profile = Database['public']['Tables']['profiles']['Row']

export type Banner = Database['public']['Tables']['banners']['Row']

export type Colaborador = Database['public']['Tables']['colaboradores']['Row']
export type ColaboradorInsert = Database['public']['Tables']['colaboradores']['Insert']

export type RifaColaborador = Database['public']['Tables']['rifa_colaboradores']['Row']
export type RifaColaboradorInsert = Database['public']['Tables']['rifa_colaboradores']['Insert']

export type AsignacionLista = Database['public']['Tables']['asignaciones_lista']['Row']
export type AsignacionListaInsert = Database['public']['Tables']['asignaciones_lista']['Insert']
export type AsignacionListaUpdate = Database['public']['Tables']['asignaciones_lista']['Update']

export type EstadoAsignacion = 'asignado' | 'devuelto' | 'reasignado'
export type EstadoNumeroFisico = 'vendido_fisico' | 'pendiente_pago'

export type UserRole = 'admin' | 'user'

export interface User {
  id: string
  email: string
  profile: Profile
}

export type ModoVenta = 'digital' | 'fisica' | 'ambos'

export interface PremioPdf {
  titulo: string
}

export interface DatosPdf {
  nombre_organizador: string
  telefono: string
  premios: PremioPdf[]
  datos_adicionales: string
}

export interface ResumenColaborador {
  colaborador_id: string
  colaborador_nombre: string
  serie_desde: number
  serie_hasta: number
  total_asignados: number
  total_vendidos: number
  total_pagados: number
  total_pendientes_pago: number
  total_disponibles: number
}