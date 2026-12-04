import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { content } from '../data/content';
import { heroImages } from '../data/images';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { ImageSlot } from './ui/ImageSlot';

// Tunable constants
export const PHONE_BREAKPOINT_PX = 720;
export const HERO_MAX_SHIFT_RATIO = 0.18;
export const HERO_BG_SCALE = 1.12;
export const HERO_LAYER_FACTORS = {
  backdrop: 0.1,
  architecture: 0.2,
  headline: 0.35,
  subject: 0.5,
  foreground: 0.8,
} as const;
export const HERO_INITIAL_PHRASE_HOLD_MS = 5400;
export const HERO_PHRASE_INTERVAL_MS = 4600;
export const HERO_LINE1_DURATION_MS = 1100;
export const HERO_LINE1_WORD_STAGGER_MS = 90;
export const HERO_PHRASE_OUT_DURATION_MS = 550;
export const HERO_PHRASE_IN_DELAY_MS = 120;
export const HERO_PHRASE_WIDTH_DELAY_MS = 120;
export const HERO_PHRASE_WIDTH_DURATION_MS = 700;
export const HERO_PHRASE_IN_DURATION_MS = 700;
export const HERO_PHRASE_CHAR_STAGGER_MS = 16;
export const HERO_SUB_DELAY_MS = 900;
export const HERO_BUTTON_DELAY_MS = 1200;

interface ExitingPhraseState {
  index: number;
  active: boolean;
}

function splitWordsWithChars(
  phrase: string,
): Array<{ word: string; chars: string[]; startIndex: number }> {
  const words = phrase.split(' ');
  let cursor = 0;
  return words.map((word) => {
    const chars = Array.from(word);
    const entry = { word, chars, startIndex: cursor };
    cursor += chars.length + 1;
    return entry;
  });
}

export function Hero() {
  const prefersReducedMotion = useReducedMotion();

  const [isPhone, setIsPhone] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia(`(max-width: ${PHONE_BREAKPOINT_PX}px)`).matches;
  });
  const isPhoneRef = useRef(isPhone);
  isPhoneRef.current = isPhone;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia(`(max-width: ${PHONE_BREAKPOINT_PX}px)`);
    setIsPhone(mq.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setIsPhone(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const containerRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const architectureRef = useRef<HTMLDivElement | null>(null);
  const headlineLayerRef = useRef<HTMLDivElement | null>(null);
  const subjectRef = useRef<HTMLDivElement | null>(null);
  const foregroundRef = useRef<HTMLDivElement | null>(null);
  const uiLayerRef = useRef<HTMLDivElement | null>(null);
  const headlineBlockRef = useRef<HTMLDivElement | null>(null);
  const measureRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const lastOffsetsRef = useRef<Record<string, number>>({});

  const [isHeroInView, setIsHeroInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const [hasEntered, setHasEntered] = useState<boolean>(prefersReducedMotion);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const phraseIndexRef = useRef(0);
  phraseIndexRef.current = phraseIndex;
  const isFirstPhraseRef = useRef(true);
  const [cycleTick, setCycleTick] = useState(0);
  const [boxTargetIndex, setBoxTargetIndex] = useState(0);
  const [isEnteringPhrase, setIsEnteringPhrase] = useState(false);
  const [exitingPhrase, setExitingPhrase] = useState<ExitingPhraseState | null>(null);
  const [phraseWidths, setPhraseWidths] = useState<number[]>([]);
  const [maxPhraseHeight, setMaxPhraseHeight] = useState<number>(0);
  const [headlineBlockHeight, setHeadlineBlockHeight] = useState<number>(0);
  const [backdropLoaded, setBackdropLoaded] = useState(false);

  // Track hero visibility so phrase rotation pauses when hero is off screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsHeroInView(entry.isIntersecting);
        }
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Track tab visibility so phrase rotation pauses when hidden
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Measure rotating phrases and headline block height
  const measurePhrases = useCallback(() => {
    const widths: number[] = [];
    let tallest = 0;

    for (let i = 0; i < content.hero.phrases.length; i += 1) {
      const node = measureRefs.current[i];
      if (!node) continue;
      const rect = node.getBoundingClientRect();
      widths[i] = Math.ceil(rect.width);
      if (rect.height > tallest) {
        tallest = Math.ceil(rect.height);
      }
    }

    if (widths.length === content.hero.phrases.length) {
      setPhraseWidths(widths);
    }
    if (tallest > 0) {
      setMaxPhraseHeight(tallest);
    }

    if (headlineBlockRef.current) {
      setHeadlineBlockHeight(Math.ceil(headlineBlockRef.current.getBoundingClientRect().height));
    }
  }, []);

  useLayoutEffect(() => {
    measurePhrases();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && headlineBlockRef.current) {
      resizeObserver = new ResizeObserver(() => {
        measurePhrases();
      });
      resizeObserver.observe(headlineBlockRef.current);
    }

    window.addEventListener('resize', measurePhrases, { passive: true });
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) measurePhrases();
    });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measurePhrases);
    };
  }, [measurePhrases]);

  useLayoutEffect(() => {
    if (headlineBlockRef.current) {
      setHeadlineBlockHeight(Math.ceil(headlineBlockRef.current.getBoundingClientRect().height));
    }
  }, [maxPhraseHeight, prefersReducedMotion]);

  // Handle reduced motion changes live without reload
  useEffect(() => {
    if (prefersReducedMotion) {
      setPhraseIndex(0);
      phraseIndexRef.current = 0;
      isFirstPhraseRef.current = true;
      setBoxTargetIndex(0);
      setIsEnteringPhrase(false);
      setExitingPhrase(null);
      setHasEntered(true);
      lastOffsetsRef.current = {};

      if (backdropRef.current) {
        backdropRef.current.style.transform = `scale(${HERO_BG_SCALE})`;
      }
      if (architectureRef.current) {
        architectureRef.current.style.transform = `scale(${HERO_BG_SCALE})`;
      }
      if (headlineLayerRef.current) headlineLayerRef.current.style.transform = '';
      if (subjectRef.current) subjectRef.current.style.transform = '';
      if (foregroundRef.current) foregroundRef.current.style.transform = '';
      if (uiLayerRef.current) uiLayerRef.current.style.transform = '';
      return;
    }

    setHasEntered(false);
    const raf = window.requestAnimationFrame(() => {
      setHasEntered(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [prefersReducedMotion]);

  // Write scroll parallax directly to layer refs when values change
  const handleScrollProgress = useCallback((p: number) => {
    const vh = window.innerHeight || 1;
    const maxShift = HERO_MAX_SHIFT_RATIO * vh * (isPhoneRef.current ? 0.5 : 1);

    const writeLayer = (
      key: string,
      el: HTMLDivElement | null,
      factor: number,
      scale?: number,
    ) => {
      if (!el) return;
      const offset = Math.round(-p * maxShift * factor * 10) / 10;
      if (lastOffsetsRef.current[key] === offset) return;
      lastOffsetsRef.current[key] = offset;
      el.style.transform = scale
        ? `translate3d(0, ${offset}px, 0) scale(${scale})`
        : `translate3d(0, ${offset}px, 0)`;
    };

    writeLayer('backdrop', backdropRef.current, HERO_LAYER_FACTORS.backdrop, HERO_BG_SCALE);
    writeLayer('architecture', architectureRef.current, HERO_LAYER_FACTORS.architecture, HERO_BG_SCALE);
    writeLayer('headline', headlineLayerRef.current, HERO_LAYER_FACTORS.headline);
    writeLayer('subject', subjectRef.current, HERO_LAYER_FACTORS.subject);
    writeLayer('foreground', foregroundRef.current, HERO_LAYER_FACTORS.foreground);
    writeLayer('ui', uiLayerRef.current, HERO_LAYER_FACTORS.headline);
  }, []);

  useScrollProgress(containerRef, handleScrollProgress, 'sticky', !prefersReducedMotion);

  // Rotating italic phrase loop with overlapped cross-fade (no blank gap)
  useEffect(() => {
    if (prefersReducedMotion || !isHeroInView || isTabHidden) {
      setExitingPhrase(null);
      setIsEnteringPhrase(false);
      return;
    }

    let cancelled = false;
    const timers: number[] = [];
    let rafId1 = 0;
    let rafId2 = 0;

    const holdMs = isFirstPhraseRef.current
      ? HERO_INITIAL_PHRASE_HOLD_MS
      : HERO_PHRASE_INTERVAL_MS;

    const cycleTimer = window.setTimeout(() => {
      if (cancelled) return;
      isFirstPhraseRef.current = false;

      const prevIndex = phraseIndexRef.current;
      const nextIndex = (prevIndex + 1) % content.hero.phrases.length;

      setExitingPhrase({ index: prevIndex, active: false });
      setPhraseIndex(nextIndex);
      phraseIndexRef.current = nextIndex;
      setIsEnteringPhrase(true);

      rafId1 = window.requestAnimationFrame(() => {
        if (cancelled) return;
        rafId2 = window.requestAnimationFrame(() => {
          if (cancelled) return;
          setExitingPhrase((prev) => (prev ? { ...prev, active: true } : null));
        });
      });

      const widthTimer = window.setTimeout(() => {
        if (cancelled) return;
        setBoxTargetIndex(nextIndex);
      }, HERO_PHRASE_WIDTH_DELAY_MS);
      timers.push(widthTimer);

      const enterTimer = window.setTimeout(() => {
        if (cancelled) return;
        setIsEnteringPhrase(false);
      }, HERO_PHRASE_IN_DELAY_MS);
      timers.push(enterTimer);

      const finishTimer = window.setTimeout(() => {
        if (cancelled) return;
        setExitingPhrase(null);
        setCycleTick((prev) => prev + 1);
      }, Math.max(HERO_PHRASE_OUT_DURATION_MS, HERO_PHRASE_IN_DELAY_MS + 100));
      timers.push(finishTimer);
    }, holdMs);

    timers.push(cycleTimer);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      window.cancelAnimationFrame(rafId1);
      window.cancelAnimationFrame(rafId2);
    };
  }, [prefersReducedMotion, isHeroInView, isTabHidden, cycleTick]);

  const activePhrase = content.hero.phrases[phraseIndex];
  const line1Words = useMemo(() => content.hero.line1.split(' '), []);
  const phraseWords = useMemo(() => splitWordsWithChars(activePhrase), [activePhrase]);
  const exitingPhraseWords = useMemo(
    () => (exitingPhrase ? splitWordsWithChars(content.hero.phrases[exitingPhrase.index]) : null),
    [exitingPhrase],
  );
  const subText = useMemo(
    () => content.hero.sub.replace('sebelum hari H.', 'sebelum\u00A0hari\u00A0H.'),
    [],
  );
  const targetPhraseWidth = phraseWidths[boxTargetIndex];

  const handleCtaClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('pesan');
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const movingLayerClass = prefersReducedMotion ? '' : 'will-change-transform';

  return (
    <section
      id="hero"
      ref={containerRef}
      data-surface="dark"
      className={`relative bg-canvas-deep text-text-on-dark ${
        prefersReducedMotion ? 'h-[100svh]' : 'h-[220vh]'
      }`}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-clip">
        {/* Layer 1: Backdrop campus image + deep green warm tone */}
        <div
          ref={backdropRef}
          aria-hidden="true"
          className={`absolute inset-0 z-10 origin-center ${movingLayerClass}`.trim()}
          style={{ transform: `scale(${HERO_BG_SCALE})` }}
        >
          <ImageSlot
            slot={heroImages.backdrop}
            variant="hero-backdrop"
            lazy={false}
            showLabel={false}
            decorative
            className="h-full w-full"
            imgClassName="object-cover object-[72%_20%] min-[721px]:object-center"
            onStatusChange={(nextStatus) => setBackdropLoaded(nextStatus === 'loaded')}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(180deg, color-mix(in srgb, var(--color-canvas-deep) 60%, transparent) 0%, color-mix(in srgb, var(--color-canvas-deep) 52%, transparent) 50%, color-mix(in srgb, var(--color-canvas-deep) 74%, transparent) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 72% 38%, color-mix(in srgb, var(--color-cream) 16%, transparent) 0%, transparent 56%)',
            }}
          />
        </div>

        {/* Layer 2: Architecture pillars/arcade with CSS mask edge fade */}
        <div
          ref={architectureRef}
          aria-hidden="true"
          className={`absolute inset-0 z-20 origin-center opacity-55 ${movingLayerClass}`.trim()}
          style={{
            transform: `scale(${HERO_BG_SCALE})`,
            maskImage:
              'radial-gradient(ellipse 88% 82% at 50% 50%, var(--color-canvas-deep) 40%, transparent 98%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 88% 82% at 50% 50%, var(--color-canvas-deep) 40%, transparent 98%)',
          }}
        >
          <ImageSlot
            slot={heroImages.architecture}
            variant="hero-architecture"
            lazy={false}
            showLabel={false}
            hidePlaceholder={backdropLoaded}
            decorative
            className="h-full w-full"
            imgClassName="object-cover object-center"
          />
        </div>

        {/* Soft canvas-deep scrim behind headline and sub zone for contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[25]"
          style={{
            backgroundImage: [
              'radial-gradient(ellipse 76% 74% at 26% 44%, color-mix(in srgb, var(--color-canvas-deep) 74%, transparent) 0%, transparent 74%)',
              'linear-gradient(90deg, color-mix(in srgb, var(--color-canvas-deep) 66%, transparent) 0%, color-mix(in srgb, var(--color-canvas-deep) 32%, transparent) 55%, transparent 82%)',
            ].join(', '),
          }}
        />

        {/* Layer 3: Headline block (behind graduate subject) */}
        <div
          ref={headlineLayerRef}
          className={`pointer-events-none absolute inset-0 z-30 ${movingLayerClass}`.trim()}
        >
          <div className="relative mx-auto h-full w-full max-w-6xl px-5 sm:px-8">
            <div
              ref={headlineBlockRef}
              className="absolute left-5 right-5 top-[14svh] sm:left-8 sm:right-auto min-[721px]:top-[38%] min-[721px]:w-[min(760px,62vw)] min-[721px]:-translate-y-1/2"
            >
              <p className="mb-4 font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                {content.hero.label}
              </p>

              <h1 className="font-display text-[clamp(44px,8.2vw,124px)] font-normal leading-[0.98] tracking-tight text-cream">
                <span className="sr-only">{content.hero.srH1}</span>

                {/* Allowed exceptions to transform/opacity only: blur on text entrance/rotation and width glide on rotating phrase box */}
                <span aria-hidden="true" className="block">
                  {/* Line 1 */}
                  <span className="block">
                    {line1Words.map((word, index) => (
                      <span key={`${word}-${index}`}>
                        <span
                          className="inline-block"
                          style={
                            prefersReducedMotion
                              ? { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' }
                              : {
                                  opacity: hasEntered ? 1 : 0,
                                  transform: hasEntered ? 'translateY(0)' : 'translateY(0.28em)',
                                  filter: hasEntered ? 'blur(0px)' : 'blur(10px)',
                                  transitionProperty: 'opacity, transform, filter',
                                  transitionDuration: `${HERO_LINE1_DURATION_MS}ms`,
                                  transitionTimingFunction: 'var(--ease-smooth)',
                                  transitionDelay: `${index * HERO_LINE1_WORD_STAGGER_MS}ms`,
                                }
                          }
                        >
                          {word}
                        </span>
                        {index < line1Words.length - 1 ? ' ' : ''}
                      </span>
                    ))}
                  </span>

                  {/* Line 2: rotating italic phrase */}
                  <span
                    className="relative mt-1.5 block overflow-clip pb-[0.18em] -mb-[0.18em] text-[clamp(28px,5.2vw,76px)] leading-[1.06]"
                    style={{
                      minHeight: maxPhraseHeight ? `${maxPhraseHeight}px` : undefined,
                    }}
                  >
                    <span
                      className="relative inline-block max-w-full align-top italic"
                      style={
                        prefersReducedMotion
                          ? undefined
                          : {
                              width: targetPhraseWidth ? `${targetPhraseWidth}px` : 'auto',
                              transitionProperty: 'width',
                              transitionDuration: `${HERO_PHRASE_WIDTH_DURATION_MS}ms`,
                              transitionTimingFunction: 'var(--ease-smooth)',
                            }
                      }
                    >
                      {exitingPhrase && exitingPhraseWords && !prefersReducedMotion && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 block"
                          style={{
                            opacity: exitingPhrase.active ? 0 : 1,
                            transform: exitingPhrase.active
                              ? 'translateY(-0.24em)'
                              : 'translateY(0)',
                            filter: exitingPhrase.active ? 'blur(8px)' : 'blur(0px)',
                            transitionProperty: 'opacity, transform, filter',
                            transitionDuration: `${HERO_PHRASE_OUT_DURATION_MS}ms`,
                            transitionTimingFunction: 'var(--ease-smooth)',
                          }}
                        >
                          {exitingPhraseWords.map((wordObj, wordIdx) => (
                            <span
                              key={`exit-${exitingPhrase.index}-w-${wordIdx}`}
                              className="inline-block whitespace-nowrap"
                            >
                              {wordObj.word}
                              {wordIdx < exitingPhraseWords.length - 1 ? '\u00A0' : ''}
                            </span>
                          ))}
                        </span>
                      )}

                      <span className="block">
                        {phraseWords.map((wordObj, wordIdx) => (
                          <span
                            key={`${phraseIndex}-w-${wordIdx}`}
                            className="inline-block whitespace-nowrap"
                          >
                            {wordObj.chars.map((char, charIdx) => {
                              const globalIdx = wordObj.startIndex + charIdx;

                              if (prefersReducedMotion) {
                                return (
                                  <span key={charIdx} className="inline-block">
                                    {char}
                                  </span>
                                );
                              }

                              const isEntering = isEnteringPhrase || !hasEntered;

                              return (
                                <span
                                  key={`${phraseIndex}-${globalIdx}`}
                                  className="inline-block"
                                  style={{
                                    opacity: isEntering ? 0 : 1,
                                    transform: isEntering ? 'translateY(0.28em)' : 'translateY(0)',
                                    filter: isEntering ? 'blur(8px)' : 'blur(0px)',
                                    transitionProperty: 'opacity, transform, filter',
                                    transitionDuration: `${HERO_PHRASE_IN_DURATION_MS}ms`,
                                    transitionTimingFunction: 'var(--ease-smooth)',
                                    transitionDelay: isEntering
                                      ? '0ms'
                                      : `${globalIdx * HERO_PHRASE_CHAR_STAGGER_MS}ms`,
                                  }}
                                >
                                  {char}
                                </span>
                              );
                            })}
                            {wordIdx < phraseWords.length - 1 ? '\u00A0' : ''}
                          </span>
                        ))}
                      </span>
                    </span>
                  </span>
                </span>
              </h1>

              {/* Hidden measurement spans matching headline width and font */}
              <div
                aria-hidden="true"
                className="pointer-events-none invisible absolute left-0 top-0 -z-10 w-full select-none font-display text-[clamp(28px,5.2vw,76px)] font-normal italic leading-[1.06] tracking-tight"
              >
                {content.hero.phrases.map((phrase, idx) => (
                  <span
                    key={phrase}
                    ref={(el) => {
                      measureRefs.current[idx] = el;
                    }}
                    className="inline-block max-w-full pb-[0.18em]"
                  >
                    {phrase}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Layer 4: Graduate cutout anchored to bottom */}
        <div
          ref={subjectRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-40 ${movingLayerClass}`.trim()}
        >
          <div className="absolute bottom-0 left-1/2 aspect-[1400/1800] h-[62svh] -translate-x-[42%] min-[721px]:left-auto min-[721px]:right-[8vw] min-[721px]:h-[88svh] min-[721px]:translate-x-0">
            <ImageSlot
              slot={heroImages.subject}
              variant="hero-subject"
              lazy={false}
              showLabel={false}
              hidePlaceholder={backdropLoaded}
              decorative
              className="h-full w-full"
              imgClassName="object-contain object-bottom"
            />
          </div>
        </div>

        {/* Layer 5: Foreground warm bokeh with mix-blend-mode: screen */}
        <div
          ref={foregroundRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-50 mix-blend-screen ${movingLayerClass}`.trim()}
        >
          <ImageSlot
            slot={heroImages.foreground}
            variant="hero-foreground"
            lazy={false}
            showLabel={false}
            decorative
            className="h-full w-full"
            imgClassName="object-cover object-center"
          />
        </div>

        {/* UI layer above all five layers: sub text and primary CTA */}
        <div
          ref={uiLayerRef}
          className={`pointer-events-none absolute inset-0 z-[55] ${movingLayerClass}`.trim()}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-56 min-[721px]:hidden"
            style={{
              backgroundImage:
                'linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--color-canvas-deep) 82%, transparent) 65%, var(--color-canvas-deep) 100%)',
            }}
          />

          <div className="relative mx-auto h-full w-full max-w-6xl px-5 sm:px-8">
            <div
              className="pointer-events-auto absolute bottom-8 left-5 right-5 sm:left-8 sm:right-auto min-[721px]:bottom-auto min-[721px]:w-[min(560px,68vw)]"
              style={
                !isPhone && headlineBlockHeight
                  ? {
                      top: `calc(38% + ${Math.ceil(headlineBlockHeight * 0.5)}px + 24px)`,
                    }
                  : undefined
              }
            >
              <p
                className="max-w-[560px] font-body text-[15px] leading-relaxed text-cream/90 sm:text-base lg:text-[17px]"
                style={
                  prefersReducedMotion
                    ? { opacity: 1, transform: 'translateY(0)' }
                    : {
                        opacity: hasEntered ? 1 : 0,
                        transform: hasEntered ? 'translateY(0)' : 'translateY(16px)',
                        transitionProperty: 'opacity, transform',
                        transitionDuration: 'var(--duration-entrance)',
                        transitionTimingFunction: 'var(--ease-smooth)',
                        transitionDelay: `${HERO_SUB_DELAY_MS}ms`,
                      }
                }
              >
                {subText}
              </p>

              <div
                className="mt-6"
                style={
                  prefersReducedMotion
                    ? { opacity: 1, transform: 'translateY(0)' }
                    : {
                        opacity: hasEntered ? 1 : 0,
                        transform: hasEntered ? 'translateY(0)' : 'translateY(16px)',
                        transitionProperty: 'opacity, transform',
                        transitionDuration: 'var(--duration-entrance)',
                        transitionTimingFunction: 'var(--ease-smooth)',
                        transitionDelay: `${HERO_BUTTON_DELAY_MS}ms`,
                      }
                }
              >
                <a
                  href="#pesan"
                  onClick={handleCtaClick}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-cream px-6 py-2.5 font-body text-sm font-medium text-text-on-light whitespace-nowrap transition-[transform,background-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:bg-cream-deep sm:text-base"
                >
                  {content.hero.button}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
