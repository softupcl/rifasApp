export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface CreateRifaRequest {
  titulo: string
  descripcion?: string
  imagen_url?: string
  precio_numero: number
  total_numeros: number
  fecha_sorteo?: string
  premio?: string
  notas?: string
}

export interface ComprarNumerosRequest {
  rifa_id?: string
  lista_id?: string
  numeros: number[]
  comprador_nombre: string
  comprador_email: string
  comprador_phone?: string
  metodo_pago: string
}

export interface ConfirmarPagoRequest {
  compra_id: string
  comprobante_url?: string
}

export interface AdminStats {
  total_rifas: number
  rifas_activas: number
  total_recaudado: number
  compras_hoy: number
  numeros_vendidos: number
  usuarios_registrados: number
}