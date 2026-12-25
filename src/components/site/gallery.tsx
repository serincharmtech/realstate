'use client';

import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { img, imgSrcSet } from '@/lib/image';
import { cn } from '@/lib/utils';

/** Swipe on phones; arrows and thumbnails everywhere. */
export function Gallery({ images, title }: { images: string[]; title: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const go = (i: number) => {
    const el = strip.current;
    el?.scrollTo({ left: el.clientWidth * Math.max(0, Math.min(images.length - 1, i)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  if (!images.length) return <div className="grid aspect-[16/9] place-items-center bg-concrete text-stone">Photos coming soon</div>;
  return (
    <div>
      <div className="relative bg-concrete">
        <div ref={strip} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto" tabIndex={0} aria-label="Photos">
          {images.map((url, i) => (
            <img
              key={url + i}
              src={img(url, 1200, 0.6)}
              srcSet={imgSrcSet(url, [640, 1200, 1800], 0.6)}
              sizes="(min-width: 1360px) 1264px, 100vw"
              alt={`${title}, photo ${i + 1} of ${images.length}`}
              loading={i ? 'lazy' : 'eager'}
              className="aspect-[4/3] w-full shrink-0 snap-center object-cover sm:aspect-[2/1]"
            />
          ))}
        </div>
        {images.length > 1 && (
          <div className="absolute bottom-0 right-0 flex items-center bg-white">
            <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous photo" className="grid h-12 w-12 place-items-center hover:bg-survey disabled:opacity-30">
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </button>
            <span className="min-w-12 text-center text-sm tabular-nums" aria-live="polite">
              {at + 1} / {images.length}
            </span>
            <button type="button" onClick={() => go(at + 1)} disabled={at === images.length - 1} aria-label="Next photo" className="grid h-12 w-12 place-items-center hover:bg-survey disabled:opacity-30">
              <ArrowRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="no-scrollbar mt-2 hidden gap-2 overflow-x-auto p-1 sm:flex">
          {images.map((url, i) => (
            <button key={url + i} type="button" onClick={() => go(i)} aria-label={`Photo ${i + 1}`} aria-current={i === at} className={cn('h-[72px] w-24 shrink-0', i === at && 'outline outline-[3px] outline-survey-deep')}>
              <img src={img(url, 200, 0.75)} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
