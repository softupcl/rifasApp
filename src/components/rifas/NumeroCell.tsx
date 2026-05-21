'use client'

import { cn } from '@/lib/utils/cn'
import type { NumeroRifa } from '@/types/app'

interface NumeroCellProps {
  numero: NumeroRifa
  isSelected: boolean
  isHovered: boolean
  onClick: () => void
  onMouseEnter: () => void
  onMouseLeave: () => void
  disabled?: boolean
}

export function NumeroCell({
  numero,
  isSelected,
  isHovered,
  onClick,
  onMouseEnter,
  onMouseLeave,
  disabled,
}: NumeroCellProps) {
  const getBackgroundColor = () => {
    if (isSelected) return 'bg-brand-500 text-white ring-2 ring-brand-300 ring-offset-2'

    switch (numero.estado) {
      case 'disponible':
        return isHovered
          ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
      case 'reservado':
        return 'bg-amber-100 text-amber-700 cursor-not-allowed opacity-80'
      case 'pagado':
        return 'bg-red-100 text-red-700 cursor-not-allowed opacity-80 line-through decoration-red-400'
      default:
        return 'bg-gray-100 text-gray-400 cursor-not-allowed'
    }
  }

  const getWinningClass = () => {
    if (numero.estado === 'pagado' && numero.compra_id) {
      return 'animate-pulse'
    }
    return ''
  }

  return (
    <button
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      disabled={disabled || numero.estado !== 'disponible'}
      className={cn(
        'h-10 w-full rounded-lg font-semibold text-sm transition-all duration-200',
        'touch-manipulation active:scale-95',
        'flex items-center justify-center',
        getBackgroundColor(),
        getWinningClass()
      )}
    >
      {numero.numero}
    </button>
  )
}