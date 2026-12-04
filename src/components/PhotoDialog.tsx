import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { content, type SpotId } from '../data/content';
import { usingPlaceholderPhotos, type ImageSlotConfig } from '../data/images';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { trapFocus } from '../lib/focusTrap';
import { ImageSlot } from './ui/ImageSlot';

const FLIP_DURATION_MS = 700;
const META_FADE_MS = 300;
const FALLBACK_FADE_MS = 300;

export interface PhotoDialogProps {
  photo: {
    id: string;
    spotId: SpotId;
    slot: ImageSlotConfig;
  } | null;
  caption: string;
  originRect: DOMRect | null;
  getOriginRect: () => DOMRect | null;
  returnFocusTo: HTMLElement | null;
  onClose: () => void;
  onOrderSpot: (spotId: SpotId) => void;
}

export function PhotoDialog({
  photo,
  caption,
  originRect,
  getOriginRect,
  returnFocusTo,
  onClose,
  onOrderSpot,
}: PhotoDialogProps) {
  const prefersReducedMotion = useReducedMotion();
  const captionId = useId();

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const mediaBoxRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const isClosingRef = useRef(false);
  const skipReturnFocusRef = useRef(false);

  const [metaVisible, setMetaVisible] = useState(false);

  const restoreScrollAndInert = useCallback(
    (restoreFocus: boolean) => {
      const rootEl = document.getElementById('root');
      if (rootEl) {
        rootEl.removeAttribute('inert');
      }
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';

      if (restoreFocus && returnFocusTo) {
        returnFocusTo.focus({ preventScroll: true });
      }
    },
    [returnFocusTo],
  );

  const requestClose = useCallback(
    (skipReturnFocus = false) => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;
      skipReturnFocusRef.current = skipReturnFocus;

      if (prefersReducedMotion) {
        restoreScrollAndInert(!skipReturnFocus);
        onClose();
        return;
      }

      setMetaVisible(false);

      const mediaBox = mediaBoxRef.current;
      const backdrop = backdropRef.current;
      const targetRect = getOriginRect();
      const currentRect = mediaBox?.getBoundingClientRect() ?? null;

      const isTargetVisible =
        targetRect !== null &&
        targetRect.width > 0 &&
        targetRect.height > 0 &&
        targetRect.bottom > 0 &&
        targetRect.top < window.innerHeight &&
        targetRect.right > 0 &&
        targetRect.left < window.innerWidth;

      if (mediaBox && currentRect && isTargetVisible && targetRect) {
        const dx =
          targetRect.left + targetRect.width / 2 - (currentRect.left + currentRect.width / 2);
        const dy =
          targetRect.top + targetRect.height / 2 - (currentRect.top + currentRect.height / 2);
        const sx = targetRect.width / Math.max(1, currentRect.width);
        const sy = targetRect.height / Math.max(1, currentRect.height);

        mediaBox.style.transitionProperty = 'transform, opacity';
        mediaBox.style.transitionDuration = `${FLIP_DURATION_MS}ms`;
        mediaBox.style.transitionTimingFunction = 'var(--ease-smooth)';
        mediaBox.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
        mediaBox.style.opacity = '0';

        if (backdrop) {
          backdrop.style.transitionProperty = 'opacity';
          backdrop.style.transitionDuration = `${FLIP_DURATION_MS}ms`;
          backdrop.style.transitionTimingFunction = 'var(--ease-smooth)';
          backdrop.style.opacity = '0';
        }

        window.setTimeout(() => {
          restoreScrollAndInert(!skipReturnFocusRef.current);
          onClose();
        }, FLIP_DURATION_MS);
        return;
      }

      if (mediaBox) {
        mediaBox.style.transitionProperty = 'opacity';
        mediaBox.style.transitionDuration = `${FALLBACK_FADE_MS}ms`;
        mediaBox.style.transitionTimingFunction = 'var(--ease-smooth)';
        mediaBox.style.opacity = '0';
      }
      if (backdrop) {
        backdrop.style.transitionProperty = 'opacity';
        backdrop.style.transitionDuration = `${FALLBACK_FADE_MS}ms`;
        backdrop.style.transitionTimingFunction = 'var(--ease-smooth)';
        backdrop.style.opacity = '0';
      }

      window.setTimeout(() => {
        restoreScrollAndInert(!skipReturnFocusRef.current);
        onClose();
      }, FALLBACK_FADE_MS);
    },
    [getOriginRect, onClose, prefersReducedMotion, restoreScrollAndInert],
  );

  useEffect(() => {
    if (!photo) return;
    isClosingRef.current = false;
    skipReturnFocusRef.current = false;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.setAttribute('inert', '');
    }

    closeButtonRef.current?.focus({ preventScroll: true });

    const cleanupTrap = dialogRef.current ? trapFocus(dialogRef.current) : undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      cleanupTrap?.();
      if (rootEl) {
        rootEl.removeAttribute('inert');
      }
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [photo, requestClose]);

  useLayoutEffect(() => {
    if (!photo) return;

    const mediaBox = mediaBoxRef.current;
    const backdrop = backdropRef.current;

    if (prefersReducedMotion) {
      if (backdrop) backdrop.style.opacity = '1';
      if (mediaBox) {
        mediaBox.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
        mediaBox.style.opacity = '1';
      }
      setMetaVisible(true);
      return;
    }

    setMetaVisible(false);

    let raf1 = 0;
    let raf2 = 0;
    let metaTimer = 0;

    if (mediaBox) {
      const finalRect = mediaBox.getBoundingClientRect();

      if (originRect && originRect.width > 0 && finalRect.width > 0) {
        const dx =
          originRect.left + originRect.width / 2 - (finalRect.left + finalRect.width / 2);
        const dy =
          originRect.top + originRect.height / 2 - (finalRect.top + finalRect.height / 2);
        const sx = originRect.width / finalRect.width;
        const sy = originRect.height / finalRect.height;

        mediaBox.style.transition = 'none';
        mediaBox.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
        mediaBox.style.opacity = '0.7';
      } else {
        mediaBox.style.transition = 'none';
        mediaBox.style.transform = 'translate3d(0, 16px, 0) scale(0.96)';
        mediaBox.style.opacity = '0';
      }

      if (backdrop) {
        backdrop.style.transition = 'none';
        backdrop.style.opacity = '0';
      }

      void mediaBox.offsetWidth;

      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          if (backdrop) {
            backdrop.style.transitionProperty = 'opacity';
            backdrop.style.transitionDuration = `${FLIP_DURATION_MS}ms`;
            backdrop.style.transitionTimingFunction = 'var(--ease-smooth)';
            backdrop.style.opacity = '1';
          }
          mediaBox.style.transitionProperty = 'transform, opacity';
          mediaBox.style.transitionDuration = `${FLIP_DURATION_MS}ms`;
          mediaBox.style.transitionTimingFunction = 'var(--ease-smooth)';
          mediaBox.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
          mediaBox.style.opacity = '1';
        });
      });

      metaTimer = window.setTimeout(() => {
        setMetaVisible(true);
      }, FLIP_DURATION_MS);
    }

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(metaTimer);
    };
  }, [photo, originRect, prefersReducedMotion]);

  if (!photo || typeof document === 'undefined') {
    return null;
  }

  const handleOrderSpot = () => {
    onOrderSpot(photo.spotId);
    isClosingRef.current = true;
    skipReturnFocusRef.current = true;
    restoreScrollAndInert(false);
    onClose();

    const orderSection = document.getElementById('pesan');
    if (orderSection) {
      orderSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={captionId}
      data-surface="dark"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
    >
      {/* Backdrop */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={() => requestClose(false)}
        className="absolute inset-0 bg-canvas-deep/88 backdrop-blur-sm"
      />

      {/* Top-right 44px close button */}
      <button
        ref={closeButtonRef}
        type="button"
        aria-label={content.a11y.close}
        onClick={() => requestClose(false)}
        className="fixed right-4 top-4 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-cream-deep/40 bg-canvas-deep/80 text-cream transition-[transform,background-color,border-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:border-cream hover:bg-canvas sm:right-6 sm:top-6"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path
            d="M4 4l10 10M14 4L4 14"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Viewer content */}
      <div
        className="relative z-10 flex flex-col items-center gap-5"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            requestClose(false);
          }
        }}
      >
        <div
          ref={mediaBoxRef}
          className="relative aspect-[3/4] overflow-hidden rounded-[24px] shadow-[0_24px_60px_color-mix(in_srgb,var(--color-canvas-deep)_65%,transparent)] will-change-transform"
          style={{
            width: 'min(92vw, 560px, calc(78svh * 0.75))',
            maxHeight: '78svh',
          }}
        >
          <ImageSlot
            slot={photo.slot}
            lazy={false}
            className="h-full w-full"
            imgClassName="object-cover object-center"
          />
        </div>

        <div
          className="flex flex-col items-center gap-4 text-center"
          style={
            prefersReducedMotion
              ? { opacity: 1, transform: 'translateY(0)' }
              : {
                  opacity: metaVisible ? 1 : 0,
                  transform: metaVisible ? 'translateY(0)' : 'translateY(8px)',
                  transitionProperty: 'opacity, transform',
                  transitionDuration: `${META_FADE_MS}ms`,
                  transitionTimingFunction: 'var(--ease-smooth)',
                }
          }
        >
          <div id={captionId} className="flex flex-col items-center gap-1.5">
            <p className="font-label text-xs uppercase tracking-[0.12em] text-cream">
              {caption}
            </p>
            {usingPlaceholderPhotos && (
              <span className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                {content.gallery.illustrationLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleOrderSpot}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-cream px-6 py-2.5 font-body text-sm font-medium text-text-on-light whitespace-nowrap transition-[transform,background-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:bg-cream-deep sm:text-base"
          >
            {content.gallery.viewerButton}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
