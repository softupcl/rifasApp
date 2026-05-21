import { PageLoader } from '@/components/ui/Spinner'

export default function DashboardSorteosPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 lg:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Historial de Sorteos</h1>
        <p className="text-gray-500 mt-1 text-sm sm:text-base">Revisa todos los sorteos realizados</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
        <div className="text-6xl mb-4">🎲</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No hay sorteos aún</h2>
        <p className="text-gray-500">Los sorteos realizados aparecerán aquí</p>
      </div>
    </div>
  )
}