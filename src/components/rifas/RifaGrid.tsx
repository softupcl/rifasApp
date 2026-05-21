'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils/cn'
import { NumeroCell } from './NumeroCell'
import type { NumeroRifa } from '@/types/app'

interface RifaGridProps {
  numeros: NumeroRifa[]
  selectedNumeros: number[]
  onSelectNumero: (numero: number) => void
  disabled?: boolean
}

export function RifaGrid({ numeros, selectedNumeros, onSelectNumero, disabled }: RifaGridProps) {
  const [hoveredNumero, setHoveredNumero] = useState<number | null>(null)

  const gridCols = useMemo(() => {
    return 'grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-15'
  }, [])

  return (
    <div className={cn('grid gap-1', gridCols)}>
      {numeros.map((numero) => {
        const isSelected = selectedNumeros.includes(numero.numero)
        const isHovered = hoveredNumero === numero.numero

        return (
          <NumeroCell
            key={numero.id}
            numero={numero}
            isSelected={isSelected}
            isHovered={isHovered}
            onClick={() => {
              if (disabled) return
              if (numero.estado !== 'disponible') return
              onSelectNumero(numero.numero)
            }}
            onMouseEnter={() => setHoveredNumero(numero.numero)}
            onMouseLeave={() => setHoveredNumero(null)}
            disabled={disabled}
          />
        )
      })}
    </div>
  )
}