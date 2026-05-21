'use client'

import { useCallback, useState, type DragEvent } from 'react'
import { Upload, X, File } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { validateFile } from '@/lib/utils/storage'

interface FileUploadProps {
  onFileSelect: (file: File) => void
  accept?: string
  maxSize?: number
  className?: string
  currentFile?: string | null
  onRemove?: () => void
}

export function FileUpload({
  onFileSelect,
  accept = 'image/*',
  className,
  currentFile,
  onRemove,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDrag = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragIn = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragOut = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const files = e.dataTransfer.files
      if (files && files.length > 0) {
        const file = files[0]
        const validationError = validateFile(file)
        if (validationError) {
          setError(validationError)
          return
        }
        setError(null)
        onFileSelect(file)
      }
    },
    [onFileSelect]
  )

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const file = files[0]
      const validationError = validateFile(file)
      if (validationError) {
        setError(validationError)
        return
      }
      setError(null)
      onFileSelect(file)
    }
  }

  if (currentFile) {
    const isUrl = currentFile.startsWith('http')
    return (
      <div className={cn('relative', className)}>
        <div className="relative rounded-lg border border-gray-200 overflow-hidden">
          {isUrl ? (
            <img
              src={currentFile}
              alt="Vista previa"
              className="w-full h-full object-cover max-h-48"
            />
          ) : (
            <div className="flex items-center gap-3 bg-gray-50 p-3">
              <File className="h-8 w-8 text-brand-500 flex-shrink-0" />
              <p className="text-sm font-medium text-gray-900 truncate">{currentFile}</p>
            </div>
          )}
          {onRemove && (
            <button
              onClick={onRemove}
              className="absolute top-2 right-2 rounded-full p-1.5 bg-white/90 shadow hover:bg-white transition-colors"
            >
              <X className="h-4 w-4 text-gray-600" />
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={cn(
        'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-all cursor-pointer hover:border-brand-400 hover:bg-brand-50/50',
        isDragging && 'border-brand-500 bg-brand-50',
        error && 'border-danger-500 bg-danger-50',
        className
      )}
    >
      <input
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="absolute inset-0 z-10 cursor-pointer opacity-0"
      />

      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 mb-3">
        <Upload className="h-6 w-6 text-brand-500" />
      </div>

      <p className="text-sm font-medium text-gray-700 mb-1">
        Arrastra una imagen aquí o haz clic para subir
      </p>
      <p className="text-xs text-gray-400">
        JPG, PNG, GIF, WebP (máx. 5MB)
      </p>

      {error && (
        <p className="mt-2 text-xs text-danger-500">{error}</p>
      )}
    </div>
  )
}