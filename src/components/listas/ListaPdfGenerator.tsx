'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FileText, Download, RefreshCw, ExternalLink, CheckCircle, Clock, Files } from 'lucide-react'

interface ListaPdfGeneratorProps {
  listaId: string
  urlPdf?: string | null
  totalListas: number
  titulo: string
  onGenerarPdf: () => Promise<void>
  isGenerando?: boolean
}

export function ListaPdfGenerator({
  listaId,
  urlPdf,
  totalListas,
  titulo,
  onGenerarPdf,
  isGenerando,
}: ListaPdfGeneratorProps) {
  const [selectedLista, setSelectedLista] = useState(1)

  const getBaseUrl = () => {
    if (!urlPdf) return ''
    return urlPdf.replace(/\/lista_\d+\.pdf$/, '')
  }

  const getListaUrl = (numLista: number) => {
    return `${getBaseUrl()}/lista_${numLista}.pdf`
  }

  const getTodasUrl = () => {
    return `${getBaseUrl()}/todas_listas.pdf`
  }

  const handleDescargarTodas = () => {
    window.open(getTodasUrl(), '_blank')
  }

  const handleDescargarEspecifica = (numLista: number) => {
    window.open(getListaUrl(numLista), '_blank')
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Venta Física - PDF
        </h3>
        {urlPdf ? (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm">PDF Generado</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-yellow-600">
            <Clock className="w-4 h-4" />
            <span className="text-sm">Sin generar</span>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Genera PDFs para imprimir y vender tu lista de rifas de forma física.
        </p>

        {/* Generate / Regenerate button */}
        <Button
          onClick={onGenerarPdf}
          isLoading={isGenerando}
          className="w-full"
        >
          {urlPdf ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              Regenerar PDFs
            </>
          ) : (
            <>
              <FileText className="w-4 h-4 mr-2" />
              Generar PDFs
            </>
          )}
        </Button>

        {urlPdf && (
          <>
            {/* Download all button */}
            <Button
              variant="outline"
              onClick={handleDescargarTodas}
              className="w-full"
            >
              <Files className="w-4 h-4 mr-2" />
              Descargar todas las listas ({totalListas}) en un archivo
            </Button>

            {/* Preview section */}
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Vista previa - Lista #{selectedLista} de {totalListas}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleDescargarEspecifica(selectedLista)}
                    className="text-sm text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    Descargar
                  </button>
                  <a
                    href={getListaUrl(selectedLista)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-500 hover:text-gray-700 inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Abrir
                  </a>
                </div>
              </div>
              <iframe
                src={getListaUrl(selectedLista)}
                className="w-full h-64 bg-gray-100"
                title={`Lista ${selectedLista}`}
              />
            </div>

            {/* List selector */}
            {totalListas > 1 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Seleccionar lista
                </label>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: totalListas }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      onClick={() => setSelectedLista(num)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        selectedLista === num
                          ? 'bg-brand-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      #{num}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  )
}