import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { content, type SpotId } from '../data/content';
import {
  galleryPhotos,
  usingPlaceholderPhotos,
  type GalleryPhotoConfig,
} from '../data/images';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useSpring } from '../hooks/useSpring';
import { PhotoDialog } from './PhotoDialog';
import { ImageSlot } from './ui/ImageSlot';

// Tunable constants
export const GALLERY_PHONE_BREAKPOINT_PX = 720;
export const GALLERY_DESKTOP_CARD_WIDTH = 340;
export const GALLERY_DESKTOP_CARD_HEIGHT = 450;
export const GALLERY_PHONE_CARD_MAX_WIDTH = 300;
export const GALLERY_PHONE_CARD_VW_RATIO = 0.78;
export const GALLERY_DESKTOP_GAP1_RATIO = 0.78;
export const GALLERY_DESKTOP_GAP2_RATIO = 0.3;
export const GALLERY_PHONE_GAP1_RATIO = 0.72;
export const GALLERY_PHONE_GAP2_RATIO = 0.24;
export const GALLERY_STAGE_PERSPECTIVE_PX = 1400;
export const GALLERY_COVERFLOW_Z_DEPTH = 60;
export const GALLERY_DRAG_THRESHOLD_PX = 6;
export const GALLERY_DRAG_SENSITIVITY = 0.7;
export const GALLERY_VELOCITY_WINDOW_MS = 80;
export const GALLERY_VELOCITY_THROW = 0.12;
export const GALLERY_SPRING_STIFFNESS = 170;
export const GALLERY_SPRING_DAMPING = 24;
export const GALLERY_CAPTION_FADE_MS = 300;
export const GALLERY_INITIAL_ITEM_ID = 'gedung-4';

export interface GalleryProps {
  selectedSpot?: SpotId | null;
  onSelectSpot?: (spotId: SpotId) => void;
}

interface ResolvedGalleryItem {
  id: string;
  spotId: SpotId;
  time: string;
  slot: GalleryPhotoConfig;
}

interface CardVisualCache {
  x: number;
  z: number;
  scale: number;
  rotateY: number;
  opacity: number;
  zIndex: number;
  hidden: boolean;
}

function mod(value: number, n: number): number {
  return ((value % n) + n) % n;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatCaption(item: ResolvedGalleryItem): string {
  const spot = content.gallery.spots.find((s) => s.id === item.spotId);
  const spotNumber = spot?.number ?? '01';
  const spotName = (spot?.name ?? item.spotId).toUpperCase();

  return content.gallery.captionTemplate
    .replace('{number}', spotNumber)
    .replace('{spotName}', spotName)
    .replace('{time}', item.time.toUpperCase());
}

export function Gallery({ onSelectSpot }: GalleryProps) {
  const prefersReducedMotion = useReducedMotion();
  const [headerRef, headerInView] = useInView<HTMLDivElement>({
    once: true,
    threshold: 0.12,
  });

  const resolvedItems = useMemo<ResolvedGalleryItem[]>(() => {
    return content.gallery.items
      .map((item) => {
        const slot = galleryPhotos.find((p) => p.id === item.slotId);
        if (!slot) return null;
        return {
          id: item.id,
          spotId: item.spotId,
          time: item.time,
          slot,
        };
      })
      .filter((entry): entry is ResolvedGalleryItem => entry !== null);
  }, []);

  const total = resolvedItems.length;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cardCacheRef = useRef<CardVisualCache[]>([]);

  const [isPhone, setIsPhone] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia(`(max-width: ${GALLERY_PHONE_BREAKPOINT_PX}px)`).matches;
  });

  const [cardDims, setCardDims] = useState(() => {
    if (typeof window === 'undefined') {
      return { width: GALLERY_DESKTOP_CARD_WIDTH, height: GALLERY_DESKTOP_CARD_HEIGHT };
    }
    const phone = window.innerWidth <= GALLERY_PHONE_BREAKPOINT_PX;
    if (!phone) {
      return { width: GALLERY_DESKTOP_CARD_WIDTH, height: GALLERY_DESKTOP_CARD_HEIGHT };
    }
    const w = Math.round(
      Math.min(window.innerWidth * GALLERY_PHONE_CARD_VW_RATIO, GALLERY_PHONE_CARD_MAX_WIDTH),
    );
    return { width: w, height: Math.round((w * 4) / 3) };
  });

  const initialIndex = useMemo(() => {
    const idx = resolvedItems.findIndex((item) => item.id === GALLERY_INITIAL_ITEM_ID);
    return idx >= 0 ? idx : 0;
  }, [resolvedItems]);

  const [centerIndex, setCenterIndex] = useState(initialIndex);
  const centerIndexRef = useRef(initialIndex);

  const [chipMode, setChipMode] = useState<'all' | 'spot'>('spot');
  const hasInteractedRef = useRef(false);

  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const [captionVisible, setCaptionVisible] = useState(true);
  const [displayedCaption, setDisplayedCaption] = useState(() =>
    resolvedItems[initialIndex] ? formatCaption(resolvedItems[initialIndex]) : '',
  );

  const [dialogState, setDialogState] = useState<{
    item: ResolvedGalleryItem;
    caption: string;
    originRect: DOMRect | null;
    returnFocusTo: HTMLElement | null;
  } | null>(null);

  const dragStateRef = useRef<{
    active: boolean;
    dragging: boolean;
    pointerId: number;
    startX: number;
    startPos: number;
    history: Array<{ pos: number; time: number }>;
  }>({
    active: false,
    dragging: false,
    pointerId: -1,
    startX: 0,
    startPos: 0,
    history: [],
  });
  const suppressClickAfterDragRef = useRef(false);

  const spring = useSpring({
    stiffness: GALLERY_SPRING_STIFFNESS,
    damping: GALLERY_SPRING_DAMPING,
    mass: 1,
    initial: initialIndex,
  });

  useEffect(() => {
    const updateDims = () => {
      const vw = window.innerWidth;
      const phone = vw <= GALLERY_PHONE_BREAKPOINT_PX;
      setIsPhone(phone);

      if (!phone) {
        setCardDims({
          width: GALLERY_DESKTOP_CARD_WIDTH,
          height: GALLERY_DESKTOP_CARD_HEIGHT,
        });
      } else {
        const w = Math.round(
          Math.min(vw * GALLERY_PHONE_CARD_VW_RATIO, GALLERY_PHONE_CARD_MAX_WIDTH),
        );
        setCardDims({ width: w, height: Math.round((w * 4) / 3) });
      }
    };

    updateDims();
    window.addEventListener('resize', updateDims, { passive: true });
    return () => window.removeEventListener('resize', updateDims);
  }, []);

  const applyCoverflowTransforms = useCallback(
    (pos: number) => {
      if (total === 0) return;

      const gap1 =
        cardDims.width * (isPhone ? GALLERY_PHONE_GAP1_RATIO : GALLERY_DESKTOP_GAP1_RATIO);
      const gap2 =
        cardDims.width * (isPhone ? GALLERY_PHONE_GAP2_RATIO : GALLERY_DESKTOP_GAP2_RATIO);

      for (let i = 0; i < total; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const d = mod(i - pos + total / 2, total) - total / 2;
        const a = Math.abs(d);
        const sign = d === 0 ? 0 : d > 0 ? 1 : -1;

        const x = sign * (gap1 * Math.min(a, 1) + gap2 * Math.max(a - 1, 0));
        const scale = 1 - 0.14 * Math.min(a, 1) - 0.11 * clamp(a - 1, 0, 1.5);
        const rotateY = sign * (15 * Math.min(a, 1) + 5 * clamp(a - 1, 0, 1.5));

        let opacity = 1;
        if (a > 2.05) {
          opacity = a >= 2.4 ? 0 : 1 - (a - 2.05) / (2.4 - 2.05);
        }

        const z = -a * GALLERY_COVERFLOW_Z_DEPTH;
        const zIndex = Math.round(100 - a * 10);
        const hidden = opacity <= 0.002;

        const rx = Math.round(x * 10) / 10;
        const rz = Math.round(z * 10) / 10;
        const rScale = Math.round(scale * 1000) / 1000;
        const rRot = Math.round(rotateY * 20) / 20;
        const rOp = hidden ? 0 : Math.round(opacity * 1000) / 1000;

        const prev = cardCacheRef.current[i];
        if (
          prev &&
          Math.abs(prev.x - rx) < 0.05 &&
          Math.abs(prev.z - rz) < 0.05 &&
          Math.abs(prev.scale - rScale) < 0.0005 &&
          Math.abs(prev.rotateY - rRot) < 0.02 &&
          Math.abs(prev.opacity - rOp) < 0.001 &&
          prev.zIndex === zIndex &&
          prev.hidden === hidden
        ) {
          continue;
        }

        cardCacheRef.current[i] = {
          x: rx,
          z: rz,
          scale: rScale,
          rotateY: rRot,
          opacity: rOp,
          zIndex,
          hidden,
        };

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${rx}px, 0, ${rz}px) scale(${rScale}) rotateY(${rRot}deg)`;
        el.style.opacity = String(rOp);
        el.style.zIndex = String(zIndex);
        el.style.visibility = hidden ? 'hidden' : 'visible';
        el.style.pointerEvents = hidden ? 'none' : 'auto';
      }

      const nearest = mod(Math.round(pos), total);
      if (nearest !== centerIndexRef.current) {
        centerIndexRef.current = nearest;
        setCenterIndex(nearest);
      }
    },
    [cardDims.width, isPhone, total],
  );

  useEffect(() => {
    applyCoverflowTransforms(spring.getPosition());

    const unsubscribe = spring.subscribe((pos, settled) => {
      applyCoverflowTransforms(pos);

      if (settled && hasInteractedRef.current && total > 0) {
        const idx = mod(Math.round(pos), total);
        const item = resolvedItems[idx];
        const spot = content.gallery.spots.find((s) => s.id === item.spotId);
        const announcement = content.gallery.liveAnnouncementTemplate
          .replace('{index}', String(idx + 1))
          .replace('{total}', String(total))
          .replace('{spotName}', spot?.name ?? item.spotId);
        setLiveAnnouncement(announcement);
      }
    });

    return unsubscribe;
  }, [applyCoverflowTransforms, resolvedItems, spring, total]);

  useEffect(() => {
    if (prefersReducedMotion) {
      spring.jumpTo(Math.round(spring.getTarget()));
    }
  }, [prefersReducedMotion, spring]);

  useEffect(() => {
    const activeItem = resolvedItems[centerIndex];
    if (!activeItem) return;
    const nextCaption = formatCaption(activeItem);
    if (nextCaption === displayedCaption) return;

    if (prefersReducedMotion) {
      setDisplayedCaption(nextCaption);
      setCaptionVisible(true);
      return;
    }

    setCaptionVisible(false);
    const timer = window.setTimeout(() => {
      setDisplayedCaption(nextCaption);
      setCaptionVisible(true);
    }, GALLERY_CAPTION_FADE_MS / 2);

    return () => window.clearTimeout(timer);
  }, [centerIndex, displayedCaption, prefersReducedMotion, resolvedItems]);

  const markInteracted = useCallback(() => {
    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
    }
  }, []);

  const moveToTarget = useCallback(
    (nextTarget: number, nextChipMode: 'all' | 'spot' = 'spot') => {
      markInteracted();
      setChipMode(nextChipMode);
      if (prefersReducedMotion) {
        spring.jumpTo(nextTarget);
      } else {
        spring.setTarget(nextTarget);
      }
    },
    [markInteracted, prefersReducedMotion, spring],
  );

  const jumpToCardIndexShortest = useCallback(
    (targetIdx: number, nextChipMode: 'all' | 'spot' = 'spot') => {
      if (total === 0) return;
      const currentTarget = spring.getTarget();
      const delta = mod(targetIdx - currentTarget + total / 2, total) - total / 2;
      moveToTarget(currentTarget + delta, nextChipMode);
    },
    [moveToTarget, spring, total],
  );

  const stepBy = useCallback(
    (delta: number, keepFocusOnCenter = false) => {
      if (total === 0) return;
      const nextTarget = Math.round(spring.getTarget()) + delta;
      moveToTarget(nextTarget);

      if (keepFocusOnCenter) {
        const nextIdx = mod(nextTarget, total);
        window.requestAnimationFrame(() => {
          cardRefs.current[nextIdx]?.focus({ preventScroll: true });
        });
      }
    },
    [moveToTarget, spring, total],
  );

  const openPhotoDialog = useCallback(
    (index: number) => {
      const item = resolvedItems[index];
      if (!item) return;
      const cardEl = cardRefs.current[index] ?? null;
      const originRect = cardEl ? cardEl.getBoundingClientRect() : null;

      setDialogState({
        item,
        caption: formatCaption(item),
        originRect,
        returnFocusTo: cardEl,
      });
    },
    [resolvedItems],
  );

  const handleStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || total === 0) return;
    suppressClickAfterDragRef.current = false;

    const currentPos = spring.getPosition();
    dragStateRef.current = {
      active: true,
      dragging: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startPos: currentPos,
      history: [{ pos: currentPos, time: performance.now() }],
    };
  };

  const handleStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || event.pointerId !== drag.pointerId) return;

    const dx = event.clientX - drag.startX;

    if (!drag.dragging) {
      if (Math.abs(dx) <= GALLERY_DRAG_THRESHOLD_PX) {
        return;
      }
      drag.dragging = true;
      suppressClickAfterDragRef.current = true;
      markInteracted();
      setChipMode('spot');
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    const nextPos = drag.startPos - dx / (cardDims.width * GALLERY_DRAG_SENSITIVITY);
    const now = performance.now();
    drag.history.push({ pos: nextPos, time: now });
    const cutoff = now - GALLERY_VELOCITY_WINDOW_MS;
    while (drag.history.length > 2 && drag.history[0].time < cutoff) {
      drag.history.shift();
    }

    spring.jumpTo(nextPos);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || event.pointerId !== drag.pointerId) return;

    const wasDragging = drag.dragging;
    drag.active = false;
    drag.dragging = false;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (!wasDragging) return;

    let velocity = 0;
    const hist = drag.history;
    if (hist.length >= 2) {
      const oldest = hist[0];
      const newest = hist[hist.length - 1];
      const dtSec = (newest.time - oldest.time) / 1000;
      if (dtSec > 0.008) {
        velocity = clamp((newest.pos - oldest.pos) / dtSec, -12, 12);
      }
    }

    const currentPos = spring.getPosition();
    const snapTarget = prefersReducedMotion
      ? Math.round(currentPos)
      : Math.round(currentPos + velocity * GALLERY_VELOCITY_THROW);

    moveToTarget(snapTarget);

    window.setTimeout(() => {
      suppressClickAfterDragRef.current = false;
    }, 50);
  };

  const handleStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const focusInsideCard = cardRefs.current.some((el) => el === document.activeElement);
      stepBy(-1, focusInsideCard);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      const focusInsideCard = cardRefs.current.some((el) => el === document.activeElement);
      stepBy(1, focusInsideCard);
    }
  };

  const activeSpotId = resolvedItems[centerIndex]?.spotId ?? null;

  const firstIndexBySpot = useMemo(() => {
    const map = new Map<SpotId, number>();
    content.gallery.spots.forEach((spot) => {
      const idx = resolvedItems.findIndex((item) => item.spotId === spot.id);
      if (idx >= 0) map.set(spot.id, idx);
    });
    return map;
  }, [resolvedItems]);

  const entered = prefersReducedMotion || headerInView;

  return (
    <section
      id="spot"
      data-surface="light"
      className="bg-cream px-5 py-20 text-text-on-light sm:px-8 md:py-28"
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* Top cream-deep divider line */}
        <div
          aria-hidden="true"
          className="mb-12 h-px w-full origin-left bg-cream-deep md:mb-16"
          style={
            prefersReducedMotion
              ? { transform: 'scaleX(1)' }
              : {
                  transform: entered ? 'scaleX(1)' : 'scaleX(0)',
                  transitionProperty: 'transform',
                  transitionDuration: 'var(--duration-entrance)',
                  transitionTimingFunction: 'var(--ease-smooth)',
                }
          }
        />

        {/* Header */}
        <div
          ref={headerRef}
          style={
            prefersReducedMotion
              ? { opacity: 1, transform: 'translateY(0)' }
              : {
                  opacity: entered ? 1 : 0,
                  transform: entered ? 'translateY(0)' : 'translateY(16px)',
                  transitionProperty: 'opacity, transform',
                  transitionDuration: 'var(--duration-entrance)',
                  transitionTimingFunction: 'var(--ease-smooth)',
                }
          }
        >
          <p className="mb-4 font-label text-xs uppercase tracking-[0.12em] text-text-on-light/75">
            {content.gallery.label}
          </p>

          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
            <h2 className="font-display text-[clamp(36px,5vw,60px)] font-normal leading-[1.05] tracking-tight text-text-on-light">
              {content.gallery.title}
            </h2>
            <div className="max-w-sm md:text-right">
              <p className="font-body text-base leading-relaxed text-text-on-light/85">
                {content.gallery.sub}
              </p>
              {usingPlaceholderPhotos && (
                <p className="mt-1.5 font-body text-sm leading-relaxed text-text-on-light/80">
                  {content.gallery.illustrationNotice}
                </p>
              )}
            </div>
          </div>
        </div>

        {total === 0 ? (
          <p className="mt-12 font-body text-base text-text-on-light/70">
            {content.a11y.placeholder}
          </p>
        ) : (
          <>
            {/* Spot filter chips */}
            <div className="mt-8 flex flex-wrap gap-2.5">
              <button
                type="button"
                aria-pressed={chipMode === 'all'}
                onClick={() => {
                  jumpToCardIndexShortest(0, 'all');
                }}
                className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-5 py-2 font-body text-sm font-medium whitespace-nowrap transition-[transform,background-color,color,border-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px ${
                  chipMode === 'all'
                    ? 'border-accent bg-accent text-cream'
                    : 'border-text-on-light/65 bg-transparent text-text-on-light hover:border-text-on-light'
                }`}
              >
                {content.gallery.allLabel}
              </button>

              {content.gallery.spots.map((spot) => {
                const isActive = chipMode === 'spot' && activeSpotId === spot.id;
                const firstIdx = firstIndexBySpot.get(spot.id) ?? 0;

                return (
                  <button
                    key={spot.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      jumpToCardIndexShortest(firstIdx, 'spot');
                    }}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-5 py-2 font-body text-sm font-medium whitespace-nowrap transition-[transform,background-color,color,border-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px ${
                      isActive
                        ? 'border-accent bg-accent text-cream'
                        : 'border-text-on-light/65 bg-transparent text-text-on-light hover:border-text-on-light'
                    }`}
                  >
                    {spot.name}
                  </button>
                );
              })}
            </div>

            {/* Full-width Coverflow Stage */}
            <div className="relative left-1/2 mt-10 w-screen -translate-x-1/2 overflow-clip py-4">
              <div
                ref={stageRef}
                role="group"
                aria-roledescription="carousel"
                aria-label={content.gallery.title}
                tabIndex={0}
                onKeyDown={handleStageKeyDown}
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
                className="relative mx-auto w-full select-none outline-none"
                style={{
                  height: `${cardDims.height + 24}px`,
                  perspective: `${GALLERY_STAGE_PERSPECTIVE_PX}px`,
                  touchAction: 'pan-y',
                }}
              >
                {resolvedItems.map((item, index) => {
                  const isCenter = index === centerIndex;

                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        cardRefs.current[index] = el;
                      }}
                      type="button"
                      tabIndex={isCenter ? 0 : -1}
                      aria-label={`${item.slot.alt} (${index + 1}/${total})`}
                      onClick={() => {
                        if (suppressClickAfterDragRef.current) return;
                        markInteracted();
                        if (isCenter) {
                          openPhotoDialog(index);
                        } else {
                          jumpToCardIndexShortest(index);
                        }
                      }}
                      className="absolute left-1/2 top-1/2 cursor-pointer overflow-hidden rounded-[24px] bg-canvas-deep shadow-[0_20px_48px_color-mix(in_srgb,var(--color-canvas-deep)_22%,transparent)] will-change-transform focus-visible:outline-2"
                      style={{
                        width: `${cardDims.width}px`,
                        height: `${cardDims.height}px`,
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      <ImageSlot
                        slot={item.slot}
                        lazy
                        className="h-full w-full"
                        imgClassName="pointer-events-none object-cover object-center"
                      />
                      {usingPlaceholderPhotos && (
                        <span className="pointer-events-none absolute left-3 top-3 rounded-[14px] border border-cream-deep/25 bg-canvas-deep/90 px-3 py-1 font-label text-xs uppercase tracking-[0.12em] text-cream">
                          {content.gallery.illustrationLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Caption and Previous / Next Controls */}
            <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div
                style={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : {
                        opacity: captionVisible ? 1 : 0,
                        transitionProperty: 'opacity',
                        transitionDuration: `${GALLERY_CAPTION_FADE_MS}ms`,
                        transitionTimingFunction: 'var(--ease-smooth)',
                      }
                }
              >
                <p className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light">
                  {displayedCaption}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label={content.a11y.previous}
                  onClick={() => stepBy(-1)}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-text-on-light/65 bg-transparent text-text-on-light transition-[transform,border-color,background-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:border-text-on-light hover:bg-paper"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <path
                      d="M11 4L6 9l5 5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  aria-label={content.a11y.next}
                  onClick={() => stepBy(1)}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-text-on-light/65 bg-transparent text-text-on-light transition-[transform,border-color,background-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:border-text-on-light hover:bg-paper"
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <path
                      d="M7 4l5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Visually hidden live region */}
            <div role="status" aria-live="polite" className="sr-only">
              {liveAnnouncement}
            </div>
          </>
        )}
      </div>

      <PhotoDialog
        photo={dialogState?.item ?? null}
        caption={dialogState?.caption ?? ''}
        originRect={dialogState?.originRect ?? null}
        getOriginRect={() => {
          if (!dialogState) return null;
          const idx = resolvedItems.findIndex((i) => i.id === dialogState.item.id);
          if (idx < 0) return null;
          return cardRefs.current[idx]?.getBoundingClientRect() ?? null;
        }}
        returnFocusTo={dialogState?.returnFocusTo ?? null}
        onClose={() => setDialogState(null)}
        onOrderSpot={(spotId) => {
          onSelectSpot?.(spotId);
        }}
      />
    </section>
  );
}
