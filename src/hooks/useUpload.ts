'use client'

import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { uploadFile } from '@/lib/utils/storage'
import toast from 'react-hot-toast'

export function useUpload() {
  const [isUploading, setIsUploading] = useState(false)
  const supabase = createClient()

  const upload = useCallback(async (file: File, bucket: string, path?: string): Promise<string> => {
    setIsUploading(true)

    try {
      const url = await uploadFile(bucket, file, path)
      toast.success('Archivo subido exitosamente')
      return url
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error subiendo archivo'
      toast.error(message)
      throw error
    } finally {
      setIsUploading(false)
    }
  }, [])

  const uploadRifaImage = useCallback(async (file: File): Promise<string> => {
    return upload(file, 'rifas-imagenes')
  }, [upload])

  const uploadAvatar = useCallback(async (file: File): Promise<string> => {
    return upload(file, 'avatares')
  }, [upload])

  const uploadComprobante = useCallback(async (file: File): Promise<string> => {
    return upload(file, 'comprobantes')
  }, [upload])

  return {
    isUploading,
    upload,
    uploadRifaImage,
    uploadAvatar,
    uploadComprobante,
  }
}