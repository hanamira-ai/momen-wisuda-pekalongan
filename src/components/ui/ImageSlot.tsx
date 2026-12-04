import { useEffect, useRef, useState } from 'react';
import type { ImageSlotConfig } from '../../data/images';

export type ImageSlotVariant =
  | 'default'
  | 'hero-backdrop'
  | 'hero-architecture'
  | 'hero-subject'
  | 'hero-foreground';

export interface ImageSlotProps {
  slot: ImageSlotConfig;
  variant?: ImageSlotVariant;
  lazy?: boolean;
  showLabel?: boolean;
  hidePlaceholder?: boolean;
  decorative?: boolean;
  className?: string;
  imgClassName?: string;
  onStatusChange?: (status: 'loading' | 'loaded' | 'error') => void;
}

export function ImageSlot({
  slot,
  variant = 'default',
  lazy = true,
  showLabel = true,
  hidePlaceholder = false,
  decorative = Boolean(slot.decorative),
  className = '',
  imgClassName = '',
  onStatusChange,
}: ImageSlotProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    setStatus('loading');
    const img = imgRef.current;
    if (img && img.complete) {
      if (img.naturalWidth > 0) {
        setStatus('loaded');
      } else {
        setStatus('error');
      }
    }
  }, [slot.path]);

  useEffect(() => {
    onStatusChangeRef.current?.(status);
  }, [status]);

  const isLoaded = status === 'loaded';
  const hasError = status === 'error';
  const showPlaceholder = !hidePlaceholder;

  return (
    <div className={`relative overflow-hidden ${className}`.trim()}>
      {/* Placeholder layer shown while loading or when image is missing */}
      {!showPlaceholder ? null : variant === 'hero-subject' ? (
        <div
          aria-hidden="true"
          className={`absolute inset-0 flex items-end justify-center transition-opacity duration-[var(--duration-medium)] ease-[var(--ease-smooth)] ${
            isLoaded ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <svg
            viewBox="0 0 360 460"
            className="h-full max-h-full w-auto"
            aria-hidden="true"
          >
            <polygon
              points="180,38 258,64 180,90 102,64"
              fill="var(--color-canvas)"
              stroke="var(--color-cream-deep)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M142 78v24c0 10 17 18 38 18s38-8 38-18V78"
              fill="var(--color-canvas)"
              stroke="var(--color-cream-deep)"
              strokeWidth="1.5"
            />
            <path
              d="M242 69v42"
              stroke="var(--color-cream-deep)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="242" cy="115" r="4" fill="var(--color-cream-deep)" />
            <ellipse
              cx="180"
              cy="128"
              rx="34"
              ry="42"
              fill="var(--color-canvas)"
              stroke="var(--color-cream-deep)"
              strokeWidth="1.5"
            />
            <path
              d="M146 168c-38 14-66 48-76 96l-18 196h256l-18-196c-10-48-38-82-76-96l-34 26-34-26Z"
              fill="var(--color-canvas)"
              stroke="var(--color-cream-deep)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M152 170l28 118 28-118"
              fill="none"
              stroke="var(--color-cream-deep)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.7"
            />
          </svg>
        </div>
      ) : variant === 'hero-foreground' ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-[var(--duration-medium)] ease-[var(--ease-smooth)] ${
            isLoaded ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            backgroundImage: [
              'radial-gradient(circle at 18% 24%, color-mix(in srgb, var(--color-cream) 22%, transparent) 0%, transparent 24%)',
              'radial-gradient(circle at 82% 32%, color-mix(in srgb, var(--color-cream-deep) 18%, transparent) 0%, transparent 28%)',
              'radial-gradient(circle at 64% 76%, color-mix(in srgb, var(--color-cream) 16%, transparent) 0%, transparent 22%)',
              'radial-gradient(circle at 28% 72%, color-mix(in srgb, var(--color-cream-deep) 14%, transparent) 0%, transparent 20%)',
            ].join(', '),
          }}
        />
      ) : variant === 'hero-backdrop' ? (
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-[var(--duration-medium)] ease-[var(--ease-smooth)] ${
            isLoaded ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            backgroundImage: [
              'radial-gradient(circle at 72% 36%, color-mix(in srgb, var(--color-cream) 20%, transparent) 0%, transparent 52%)',
              'radial-gradient(circle at 24% 78%, color-mix(in srgb, var(--color-cream-deep) 14%, transparent) 0%, transparent 48%)',
              'linear-gradient(160deg, var(--color-canvas) 0%, var(--color-canvas-deep) 68%, var(--color-canvas-deep) 100%)',
            ].join(', '),
          }}
        />
      ) : variant === 'hero-architecture' ? (
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-[var(--duration-medium)] ease-[var(--ease-smooth)] ${
            isLoaded ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            backgroundImage: [
              'radial-gradient(ellipse 60% 55% at 68% 42%, color-mix(in srgb, var(--color-cream-deep) 18%, transparent) 0%, transparent 65%)',
              'repeating-linear-gradient(90deg, transparent 0, transparent 14%, color-mix(in srgb, var(--color-cream-deep) 10%, transparent) 14%, color-mix(in srgb, var(--color-cream-deep) 10%, transparent) 16%)',
            ].join(', '),
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className={`absolute inset-0 flex items-end justify-start p-4 transition-opacity duration-[var(--duration-medium)] ease-[var(--ease-smooth)] ${
            isLoaded ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            backgroundImage:
              'linear-gradient(155deg, var(--color-canvas) 0%, var(--color-canvas-deep) 58%, color-mix(in srgb, var(--color-cream-deep) 24%, var(--color-canvas-deep)) 100%)',
          }}
        >
          {showLabel && (
            <span className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
              {slot.slotLabel}
            </span>
          )}
        </div>
      )}

      {!hasError && (
        <img
          ref={imgRef}
          src={slot.path}
          width={slot.width}
          height={slot.height}
          alt={decorative ? '' : slot.alt}
          aria-hidden={decorative ? true : undefined}
          loading={lazy ? 'lazy' : 'eager'}
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`relative h-full w-full transition-opacity duration-[var(--duration-medium)] ease-[var(--ease-smooth)] ${
            isLoaded ? 'opacity-100' : 'pointer-events-none opacity-0'
          } ${imgClassName}`.trim()}
        />
      )}
    </div>
  );
}
