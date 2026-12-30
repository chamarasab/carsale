'use client';

import { ChevronLeft, ChevronRight, Pause, PhoneCall, Play } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CustomerHandover } from '@/lib/types';
import { vendorContact } from '@/lib/vendor-contact';

const portraitPhotoNumbers = new Set([
  6, 7, 8, 9, 10, 11, 12, 14, 15, 20, 21, 29, 30, 31, 32, 33, 35, 37, 38, 39, 40, 41,
]);
const manuallyCroppedCardPhotos = new Set([7, 12, 14, 40, 41]);
const featuredHandoverAd = {
  cardSrc: '/customer-handovers/handover-ad-01.webp',
  id: 'bundled-ad-1',
  isAd: true,
  portrait: true,
};
const latestHandoverPhotos = [42, 43, 44].map((photoNumber) => ({
  cardSrc: `/customer-handovers/handover-${photoNumber}.webp`,
  id: `bundled-${photoNumber}`,
  isAd: false,
  portrait: true,
}));
const bundledHandoverPhotos = [
  featuredHandoverAd,
  ...latestHandoverPhotos,
  ...Array.from({ length: 41 }, (_, index) => ({
    cardSrc: manuallyCroppedCardPhotos.has(index + 1)
      ? `/customer-handovers/handover-${String(index + 1).padStart(2, '0')}-card.webp`
      : `/customer-handovers/handover-${String(index + 1).padStart(2, '0')}.webp`,
    id: `bundled-${index + 1}`,
    isAd: false,
    portrait: portraitPhotoNumbers.has(index + 1),
  })),
];

const autoplayDelayMs = 4500;
const adAutoplayDelayMs = 9000;

export function CustomerHandoverCarousel({
  handovers,
}: {
  handovers?: CustomerHandover[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [failedIds, setFailedIds] = useState<Set<string>>(() => new Set());
  const handoverPhotos = useMemo(() => {
    const items =
      handovers === undefined
        ? bundledHandoverPhotos
        : handovers.map((handover) => {
            const cardSrc = handover.cardImageUrl ?? handover.imageUrl;
            const isAd =
              handover._id === featuredHandoverAd.id || cardSrc.endsWith('/handover-ad-01.webp');
            return {
              cardSrc,
              id: handover._id,
              isAd,
              portrait: handover.portrait ?? true,
            };
          });

    return items.filter((item) => !failedIds.has(item.id));
  }, [failedIds, handovers]);

  const goToPhoto = useCallback((requestedIndex: number, behavior: ScrollBehavior = 'smooth') => {
    const scroller = scrollerRef.current;
    if (!scroller || handoverPhotos.length === 0) return;

    const index = (requestedIndex + handoverPhotos.length) % handoverPhotos.length;
    const slide = scroller.querySelector<HTMLElement>(`[data-handover-index="${index}"]`);
    if (!slide) return;

    scroller.scrollTo({ left: slide.offsetLeft, behavior });
    setActiveIndex(index);
  }, [handoverPhotos.length]);

  const syncActivePhoto = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const slides = Array.from(scroller.querySelectorAll<HTMLElement>('[data-handover-index]'));
    const closest = slides.reduce((current, slide) =>
      Math.abs(slide.offsetLeft - scroller.scrollLeft) <
      Math.abs(current.offsetLeft - scroller.scrollLeft)
        ? slide
        : current,
    );

    setActiveIndex(Number(closest.dataset.handoverIndex));
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) setPaused(true);

    const pauseForReducedMotion = (event: MediaQueryListEvent) => {
      if (event.matches) setPaused(true);
    };

    reducedMotion.addEventListener('change', pauseForReducedMotion);
    return () => reducedMotion.removeEventListener('change', pauseForReducedMotion);
  }, []);

  useEffect(() => {
    if (handoverPhotos.length === 0 || paused || interacting) return;

    const delay = handoverPhotos[activeIndex]?.isAd ? adAutoplayDelayMs : autoplayDelayMs;
    const timer = window.setTimeout(() => goToPhoto(activeIndex + 1), delay);
    return () => window.clearTimeout(timer);
  }, [activeIndex, goToPhoto, handoverPhotos, interacting, paused]);

  if (handoverPhotos.length === 0) return null;

  return (
    <section
      aria-labelledby="customer-handovers-title"
      className="bg-jdm-panel border-y border-white/10 py-14 text-white"
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteracting(false);
      }}
      onFocusCapture={() => setInteracting(true)}
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <a
              aria-label={`Call Genuine Automobiles on ${vendorContact.callLabel}`}
              className="mb-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#22c55e] to-[#00b894] px-5 text-center text-sm font-black text-white shadow-theme transition hover:-translate-y-0.5 hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-[#22c55e]/25 sm:hidden"
              href={`tel:${vendorContact.callLabel}`}
            >
              <PhoneCall aria-hidden size={19} />
              Call {vendorContact.callLabel}
            </a>
            <p className="text-xs font-black uppercase tracking-wide text-brass">Customer handovers</p>
            <h2 className="mt-2 text-4xl font-black leading-tight text-white" id="customer-handovers-title">
              Real cars. Real handovers.
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/68 sm:text-base">
              A selection of vehicles proudly handed over to customers by Genuine Automobiles.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="mr-2 min-w-16 text-sm font-black tabular-nums text-white/72" aria-label={`Photo ${activeIndex + 1} of ${handoverPhotos.length}`}>
              {String(activeIndex + 1).padStart(2, '0')} / {handoverPhotos.length}
            </div>
            <button
              aria-label="Previous handover photo"
              className="grid size-11 place-items-center rounded-panel border border-white/15 text-white transition hover:border-brass hover:text-brass"
              onClick={() => goToPhoto(activeIndex - 1)}
              title="Previous photo"
              type="button"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              aria-label={paused ? 'Play handover slideshow' : 'Pause handover slideshow'}
              className="grid size-11 place-items-center rounded-panel border border-white/15 text-white transition hover:border-brass hover:text-brass"
              onClick={() => setPaused((current) => !current)}
              title={paused ? 'Play slideshow' : 'Pause slideshow'}
              type="button"
            >
              {paused ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <button
              aria-label="Next handover photo"
              className="grid size-11 place-items-center rounded-panel border border-white/15 text-white transition hover:border-brass hover:text-brass"
              onClick={() => goToPhoto(activeIndex + 1)}
              title="Next photo"
              type="button"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div
          aria-label="Customer vehicle handover photos"
          className="customer-handover-scroller relative mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          onScroll={syncActivePhoto}
          ref={scrollerRef}
          role="region"
        >
          {handoverPhotos.map(({ cardSrc, id, isAd, portrait }, index) => (
            <article
              aria-label={
                isAd
                  ? 'GenUwin Auto (PVT) Ltd personal vehicle import advertisement'
                  : `Customer handover photo ${index + 1}`
              }
              className="relative aspect-[4/3] flex-none basis-[88%] snap-start overflow-hidden rounded-panel border border-white/10 bg-[#11162d] sm:basis-[58%] lg:basis-[42%]"
              data-handover-index={index}
              key={id}
            >
              <Image
                alt={
                  isAd
                    ? 'GenUwin Auto (PVT) Ltd personal vehicle import advertisement: Bring your dream car to Sri Lanka with ease at a significantly lower price than local car dealers'
                    : `Genuine Automobiles customer with a delivered vehicle, photo ${index + 1}`
                }
                className={`${portrait ? 'object-cover' : 'object-contain'} pointer-events-none select-none object-center`}
                fetchPriority={index > 1 ? 'low' : undefined}
                fill
                onError={() => {
                  setFailedIds((current) => {
                    if (current.has(id)) return current;
                    const next = new Set(current);
                    next.add(id);
                    return next;
                  });
                }}
                priority={index === 0}
                quality={isAd ? 90 : 70}
                sizes="(max-width: 639px) 88vw, (max-width: 1023px) 58vw, 42vw"
                src={cardSrc}
                unoptimized={cardSrc.startsWith('/api/media/')}
              />
            </article>
          ))}
        </div>

        <div className="mt-5 h-1 overflow-hidden bg-white/12" aria-hidden="true">
          <div
            className="bg-brand-gradient h-full transition-[width] duration-300"
            style={{ width: `${((activeIndex + 1) / handoverPhotos.length) * 100}%` }}
          />
        </div>
      </div>
    </section>
  );
}
