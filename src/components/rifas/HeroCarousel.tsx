'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { Banner } from '@/types/app'

interface HeroCarouselProps {
  banners: Banner[]
}

export function HeroCarousel({ banners }: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  if (!banners || banners.length === 0) {
    return (
      <div className="relative h-[500px] bg-gradient-to-r from-brand-600 to-accent-500 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <span className="text-8xl mb-4 block">🎉</span>
            <h2 className="text-3xl font-bold mb-2">¡Bienvenido a Rifas App!</h2>
            <p className="text-lg opacity-80">Próximamente rifas increíbles</p>
          </div>
        </div>
      </div>
    )
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length)
  }

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length)
  }

  const goToSlide = (index: number) => {
    setCurrentIndex(index)
  }

  const currentBanner = banners[currentIndex]

  return (
    <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-2xl group">
      <div className="absolute inset-0">
        {currentBanner.imagen_url ? (
          <Image
            src={currentBanner.imagen_url}
            alt={currentBanner.titulo}
            fill
            className="object-cover transition-opacity duration-500"
            priority
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-brand-600 to-accent-500" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      </div>

      <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
        <div className="max-w-2xl animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-lg">
            {currentBanner.titulo}
          </h2>
          {currentBanner.subtitulo && (
            <p className="text-xl text-white/90 mb-6 drop-shadow">
              {currentBanner.subtitulo}
            </p>
          )}
          {currentBanner.rifa_id && (
            <Link
              href={`/rifas/${currentBanner.rifa_id}`}
              className="inline-flex items-center px-6 py-3 bg-white text-brand-600 font-semibold rounded-xl hover:bg-brand-50 transition-colors shadow-lg"
            >
              Ver rifa
              <ChevronRight className="ml-2 w-5 h-5" />
            </Link>
          )}
        </div>
      </div>

      {banners.length > 1 && (
        <>
          <button
            onClick={goToPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-white/30"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-white/30"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={cn(
                  'w-3 h-3 rounded-full transition-all',
                  index === currentIndex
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