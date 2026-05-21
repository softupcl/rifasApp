import { createClient } from '@/lib/supabase/client'

export async function optimizeImage(file: File, maxWidth = 1200, maxHeight = 1200, quality = 0.8): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      let { width, height } = img

      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height)
        width = Math.round(width * ratio)
        height = Math.round(height * ratio)
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Could not get canvas context'))
        return
      }

      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Could not convert to blob'))
            return
          }

          const optimizedFileName = file.name.replace(/\.[^.]+$/, '.jpg')
          const optimizedFile = new File([blob], optimizedFileName, { type: 'image/jpeg' })
          resolve(optimizedFile)
        },
        'image/jpeg',
        quality
      )
    }

    img.onerror = () => reject(new Error('Could not load image'))
    img.src = URL.createObjectURL(file)
  })
}

export async function uploadFile(
  bucket: string,
  file: File,
  path?: string,
  optimize = true
): Promise<string> {
  const supabase = createClient()

  let fileToUpload = file
  let contentType = file.type

  if (optimize && file.type.startsWith('image/')) {
    try {
      fileToUpload = await optimizeImage(file)
      contentType = 'image/jpeg'
    } catch (error) {
      console.warn('Image optimization failed, using original file:', error)
    }
  }

  const filePath = path ?? `${Date.now()}-${fileToUpload.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, fileToUpload, {
      cacheControl: '3600',
      upsert: false,
      contentType,
    })

  if (error) {
    console.error('Supabase storage error:', error)
    throw new Error(`Error uploading file: ${error.message}`)
  }

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path)

  return urlData.publicUrl
}

export function getPublicUrl(bucket: string, path: string): string {
  const supabase = createClient()
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

export async function deleteFile(bucket: string, path: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.storage.from(bucket).remove([path])

  if (error) {
    throw new Error(`Error deleting file: ${error.message}`)
  }
}

export const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
]

export const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

export function validateFile(file: File): string | null {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return 'Tipo de archivo no permitido. Solo JPG, PNG, GIF, WebP'
  }

  if (file.size > MAX_FILE_SIZE) {
    return 'El archivo es demasiado grande. Máximo 5MB'
  }

  return null
}