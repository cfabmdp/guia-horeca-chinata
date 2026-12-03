import { useEffect, useRef, useState } from 'react';
import { CONOCE_SLIDES, POINTS_OF_INTEREST } from '../data/guideData.ts';
import type { UiDictionary } from '../data/i18n.ts';
import type { LanguageCode } from '../types/horeca.ts';
import { getGoogleMapsSearchUrl } from '../utils/locationLinks.ts';
import { ImageWithFallback } from './ImageWithFallback.tsx';

interface ConoceMalpartidaViewProps {
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
}

export function ConoceMalpartidaView({ language, copy }: ConoceMalpartidaViewProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [pointsOpen, setPointsOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % CONOCE_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const handleTouchStart = (clientX: number) => {
    touchStartX.current = clientX;
  };

  const handleTouchEnd = (clientX: number) => {
    if (touchStartX.current === null) return;
    const delta = clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta > 0) {
        setSlideIndex((prev) => (prev - 1 + CONOCE_SLIDES.length) % CONOCE_SLIDES.length);
      } else {
        setSlideIndex((prev) => (prev + 1) % CONOCE_SLIDES.length);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Carrusel de 6 diapositivas */}
      <div
        className="relative h-[420px] w-full overflow-hidden rounded-[20px] bg-stone-200 shadow-[0_6px_14px_rgba(0,0,0,0.12)] sm:h-[500px]"
        onTouchStart={(event) => {
          const touch = event.changedTouches[0];
          if (touch) handleTouchStart(touch.screenX);
        }}
        onTouchEnd={(event) => {
          const touch = event.changedTouches[0];
          if (touch) handleTouchEnd(touch.screenX);
        }}
      >
        <div
          style={{ transform: `translateX(-${slideIndex * 100}%)` }}
          className="flex h-full w-full transition-transform duration-500 ease-out"
        >
          {CONOCE_SLIDES.map((slide) => (
            <div key={slide.id} className="relative h-full w-full shrink-0">
              <ImageWithFallback
                src={slide.imagePath}
                alt={slide.title[language]}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-black/45 px-5 py-5 pb-10 text-white backdrop-blur-[2px] sm:px-6 sm:py-6 sm:pb-11">
                <h2 className="text-xl font-extrabold sm:text-2xl">{slide.title[language]}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-white/95 sm:text-base">
                  {slide.description[language]}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-3.5 z-10 flex justify-center gap-2.5">
          {CONOCE_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setSlideIndex(idx)}
              aria-label={slide.title[language]}
              className={`h-2.5 w-2.5 rounded-full transition ${
                idx === slideIndex ? 'scale-125 bg-white shadow' : 'bg-white/60 hover:bg-white/85'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Acordeón de Puntos de interés */}
      <div className="overflow-hidden rounded-[20px] border border-[#cbd5e1] bg-white">
        <button
          type="button"
          onClick={() => setPointsOpen((prev) => !prev)}
          aria-expanded={pointsOpen}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left text-[15px] font-bold text-[#1f2a24] transition hover:bg-[#f1f5ef]"
        >
          <span>{copy.pointsOfInterestTitle}</span>
          <span
            aria-hidden="true"
            className={`text-lg transition-transform duration-200 ${pointsOpen ? 'rotate-90' : ''}`}
          >
            ›
          </span>
        </button>

        {pointsOpen && (
          <div className="divide-y divide-stone-200/70 border-t border-stone-200 px-4 py-2">
            {POINTS_OF_INTEREST.map((poi) => {
              const mapHref = poi.address
                ? getGoogleMapsSearchUrl(poi.name.es, poi.address)
                : poi.lat !== undefined && poi.lng !== undefined
                  ? `https://www.google.com/maps/search/?api=1&query=${poi.lat},${poi.lng}`
                  : getGoogleMapsSearchUrl(poi.name.es);

              return (
                <div
                  key={poi.id}
                  className="flex flex-wrap items-start gap-2 py-3"
                >
                  <div className="flex flex-1 flex-col gap-0.5">
                    <strong className="text-sm font-semibold text-[#1f2a24]">
                      {poi.icon} {poi.name[language]}
                    </strong>
                    {poi.address && (
                      <span className="text-xs text-[#5a6b5e]">{poi.address}</span>
                    )}
                  </div>

                  {mapHref && (
                    <a
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-[40px] bg-black/60 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-black/80"
                    >
                      <span aria-hidden="true">📍</span>
                      <span>{copy.actionDirections}</span>
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
