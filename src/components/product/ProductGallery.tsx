import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, X, ZoomIn } from 'lucide-react';
import type { ProductImage } from '@/types';
import { cn } from '@/utils';
import { Img } from '@/components/ui';
import { useI18n } from '@/i18n';

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const { t, lang } = useI18n();
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const count = images.length;
  const go = useCallback((d: number) => setIndex((i) => (i + d + count) % count), [count]);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [zoom, go]);

  if (!count) {
    return (
      <div className="grid aspect-square place-items-center rounded-3xl bg-slate-100 text-slate-300">
        <ImageOff className="h-14 w-14" aria-hidden />
      </div>
    );
  }
  const current = images[index];
  const navBtn =
    'absolute top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-navy-800 shadow-card backdrop-blur transition hover:bg-white';

  return (
    <div>
      <div className="group relative overflow-hidden rounded-3xl bg-slate-100 ring-1 ring-slate-900/5">
        <button
          type="button"
          onClick={() => setZoom(true)}
          className="block w-full cursor-zoom-in"
          aria-label={t('enlargeImage')}
        >
          <Img
            key={current.id}
            src={current.url}
            alt={(lang === 'ka' && current.alt) || name}
            width={current.width}
            height={current.height}
            priority={index === 0}
            className="aspect-square h-auto w-full animate-fade-up object-cover"
          />
        </button>
        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-navy-950/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
          <ZoomIn className="h-3.5 w-3.5" aria-hidden /> {index + 1} / {count}
        </span>
        {count > 1 && (
          <>
            <button type="button" className={cn(navBtn, 'left-3')} onClick={() => go(-1)} aria-label={t('prevImage')}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" className={cn(navBtn, 'right-3')} onClick={() => go(1)} aria-label={t('nextImage')}>
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:gap-3" aria-label={t('images')}>
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${t('image')} ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  'block overflow-hidden rounded-xl bg-slate-100 ring-2 transition',
                  i === index ? 'ring-navy-500' : 'ring-transparent hover:ring-slate-300',
                )}
              >
                <Img src={img.thumb} alt="" width={120} height={120} className="aspect-square w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={name}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur-sm"
          onClick={() => setZoom(false)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label={t('close')}
            onClick={() => setZoom(false)}
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={current.url}
            alt={(lang === 'ka' && current.alt) || name}
            width={current.width}
            height={current.height}
            className="max-h-[88vh] w-auto max-w-full rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {count > 1 && (
            <>
              <button
                type="button"
                className={cn(navBtn, 'left-4')}
                onClick={(e) => {
                  e.stopPropagation();
                  go(-1);
                }}
                aria-label={t('prevImage')}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                className={cn(navBtn, 'right-4')}
                onClick={(e) => {
                  e.stopPropagation();
                  go(1);
                }}
                aria-label={t('nextImage')}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
