export function generateNumeros(total: number): number[] {
  return Array.from({ length: total }, (_, i) => i + 1)
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function getNumerosPorEstado(
  numeros: Array<{ numero: number; estado: string }>,
  estado: 'disponible' | 'reservado' | 'pagado'
): number[] {
  return numeros.filter((n) => n.estado === estado).map((n) => n.numero)
}

export function calcularProgreso(vendidos: number, total: number): number {
  if (total === 0) return 0
  return Math.round((vendidos / total) * 100)
}