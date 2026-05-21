'use client'

import { useState, useEffect, useCallback } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { Banner } from '@/types/app'

interface EmblaCarouselProps {
  banners: Banner[]
  options?: {
    loop?: boolean
    delay?: number
  }
}

export function EmblaCarousel({ banners, options }: EmblaCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true })
  const [selectedIndex, setSelectedIndex] = useState(0)

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext()
  }, [emblaApi])

  const scrollTo = useCallback((index: number) => {
    if (emblaApi) emblaApi.scrollTo(index)
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap())
    }

    emblaApi.on('select', onSelect)

    const autoPlay = setInterval(() => {
      if (options?.loop !== false) {
        emblaApi.scrollNext()
      }
    }, options?.delay || 5000)

    return () => {
      emblaApi.off('select', onSelect)
      clearInterval(autoPlay)
    }
  }, [emblaApi, options])

  if (!banners || banners.length === 0) return null

  const currentBanner = banners[selectedIndex]

  return (
    <div className="relative h-[450px] rounded-2xl overflow-hidden shadow-2xl group">
      <div className="absolute inset-0" ref={emblaRef}>
        <div className="flex h-full">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              className="flex-[0_0_100%] h-full relative"
            >
              {banner.imagen_url ? (
                <Image
                  src={banner.imagen_url}
                  alt={banner.titulo}
                  fill
                  className="object-cover transition-opacity duration-500"
                  priority={index === 0}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-brand-500 to-accent-500" />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

              <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
                <div className="max-w-2xl animate-fade-in">
                  <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-lg">
                    {banner.titulo}
                  </h2>
                  {banner.subtitulo && (
                    <p className="text-xl text-white/90 mb-6 drop-shadow">
                      {banner.subtitulo}
                    </p>
                  )}
                  {banner.rifa_id && (
                    <Link
                      href={`/rifas/${banner.rifa_id}`}
                      className="inline-flex items-center px-6 py-3 bg-white text-brand-600 font-semibold rounded-xl hover:bg-brand-50 transition-colors shadow-lg"
                    >
                      Ver rifa
                      <ChevronRight className="ml-2 w-5 h-5" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {banners.length > 1 && (
        <>
          <button
            onClick={scrollPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-white/30 z-10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={scrollNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-white/30 z-10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
            {banners.map((banner, index) => (
              <button
                key={banner.id}
                onClick={() => scrollTo(index)}
                className={cn(
                  'w-3 h-3 rounded-full transition-all',
                  index === selectedIndex
                    ? 'bg-white w-8'
                    : 'bg-white/50 hover:bg-white/80'
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}