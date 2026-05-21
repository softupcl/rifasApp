import { cn } from '@/lib/utils/cn'
import { formatCurrency } from '@/lib/utils/format'

interface RifaStatsProps {
  totalNumeros: number
  numerosDisponibles: number
  numerosReservados: number
  numerosVendidos: number
  precioPorNumero: number
  className?: string
}

export function RifaStats({
  totalNumeros,
  numerosDisponibles,
  numerosReservados,
  numerosVendidos,
  precioPorNumero,
  className,
}: RifaStatsProps) {
  const progreso = totalNumeros > 0 ? Math.round((numerosVendidos / totalNumeros) * 100) : 0
  const totalRecaudado = numerosVendidos * precioPorNumero

  return (
    <div className={cn('grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-4', className)}>
      <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
        <p className="text-sm text-emerald-600 font-medium">Disponibles</p>
        <p className="text-2xl font-bold text-emerald-700">{numerosDisponibles}</p>
      </div>

      <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
        <p className="text-sm text-amber-600 font-medium">Reservados</p>
        <p className="text-2xl font-bold text-amber-700">{numerosReservados}</p>
      </div>

      <div className="bg-rose-50 rounded-xl p-4 border border-rose-100">
        <p className="text-sm text-rose-600 font-medium">Vendidos</p>
        <p className="text-2xl font-bold text-rose-700">{numerosVendidos}</p>
      </div>

      <div className="bg-brand-50 rounded-xl p-4 border border-brand-100">
        <p className="text-sm text-brand-600 font-medium">Recaudado</p>
        <p className="text-2xl font-bold text-brand-700">{formatCurrency(totalRecaudado)}</p>
      </div>

      <div className="col-span-2 sm:col-span-4 lg:col-span-2 bg-gray-50 rounded-xl p-4 border border-gray-100">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-600">Progreso de ventas</span>
          <span className="text-sm font-semibold text-gray-900">{progreso}%</span>
        </div>
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all duration-500"
            style={{ width: `${progreso}%` }}
          />
        </div>
      </div>
    </div>
  )
}