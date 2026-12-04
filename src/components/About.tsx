import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { content } from '../data/content';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollProgress } from '../hooks/useScrollProgress';

const WORD_MIN_OPACITY = 0.2;
const WORD_TAIL_PADDING = 3;

export function About() {
  const prefersReducedMotion = useReducedMotion();
  const statementRef = useRef<HTMLParagraphElement | null>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const lastOpacitiesRef = useRef<number[]>([]);
  const [fillActive, setFillActive] = useState(false);

  const [sectionRef, sectionInView] = useInView<HTMLDivElement>({
    once: true,
    threshold: 0.12,
  });

  const statementWords = useMemo(() => content.about.text.split(' '), []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setFillActive(false);
      lastOpacitiesRef.current = [];
      wordRefs.current.forEach((node) => {
        if (node) node.style.opacity = '1';
      });
      return;
    }

    setFillActive(true);
  }, [prefersReducedMotion]);

  const handleEnterProgress = useCallback(
    (p: number) => {
      const total = statementWords.length;
      for (let i = 0; i < total; i += 1) {
        const node = wordRefs.current[i];
        if (!node) continue;
        const raw = p * (total + WORD_TAIL_PADDING) - i;
        const clamped = Math.min(1, Math.max(0, raw));
        const opacity =
          Math.round((WORD_MIN_OPACITY + (1 - WORD_MIN_OPACITY) * clamped) * 100) / 100;

        if (lastOpacitiesRef.current[i] !== opacity) {
          lastOpacitiesRef.current[i] = opacity;
          node.style.opacity = String(opacity);
        }
      }
    },
    [statementWords.length],
  );

  useScrollProgress(statementRef, handleEnterProgress, 'enter', !prefersReducedMotion);

  const entered = prefersReducedMotion || sectionInView;

  return (
    <section
      id="tentang"
      data-surface="light"
      className="bg-paper px-5 py-20 text-text-on-light sm:px-8 md:py-28"
    >
      <div ref={sectionRef} className="mx-auto w-full max-w-6xl">
        {/* Top cream-deep divider line drawing from left on enter */}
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

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-x-12 md:gap-y-10">
          {/* Desktop Left Top: Section Label */}
          <div className="order-1 md:col-span-5 md:col-start-1 md:row-start-1 md:self-start">
            <h2 className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light/75">
              {content.about.label}
            </h2>
          </div>

          {/* Right Column: Statement with word-by-word scroll fill + italic closing line */}
          <div className="order-2 md:col-span-7 md:col-start-6 md:row-span-2 md:row-start-1">
            <p
              ref={statementRef}
              className="font-display text-[clamp(30px,4.2vw,56px)] font-normal leading-[1.12] text-text-on-light"
            >
              {statementWords.map((word, index) => (
                <span key={`${word}-${index}`}>
                  <span
                    ref={(el) => {
                      wordRefs.current[index] = el;
                    }}
                    className="inline-block"
                    style={
                      fillActive && !prefersReducedMotion
                        ? {
                            transitionProperty: 'opacity',
                            transitionDuration: 'var(--duration-small)',
                            transitionTimingFunction: 'var(--ease-smooth)',
                          }
                        : { opacity: 1 }
                    }
                  >
                    {word}
                  </span>
                  {index < statementWords.length - 1 ? ' ' : ''}
                </span>
              ))}
            </p>

            <p
              className="mt-8 w-[652px] max-w-full font-display text-[25px] italic leading-[35.75px] text-text-on-light/85 md:mt-10"
              style={
                prefersReducedMotion
                  ? { opacity: 1, transform: 'translateY(0)' }
                  : {
                      opacity: entered ? 1 : 0,
                      transform: entered ? 'translateY(0)' : 'translateY(16px)',
                      transitionProperty: 'opacity, transform',
                      transitionDuration: 'var(--duration-entrance)',
                      transitionTimingFunction: 'var(--ease-smooth)',
                      transitionDelay: '160ms',
                    }
              }
            >
              {content.about.closing}
            </p>
          </div>

          {/* Left Bottom (Wrapping row below statement on phones): Three markers */}
          <div
            className="order-3 md:col-span-5 md:col-start-1 md:row-start-2 md:self-end"
            style={
              prefersReducedMotion
                ? { opacity: 1, transform: 'translateY(0)' }
                : {
                    opacity: entered ? 1 : 0,
                    transform: entered ? 'translateY(0)' : 'translateY(16px)',
                    transitionProperty: 'opacity, transform',
                    transitionDuration: 'var(--duration-entrance)',
                    transitionTimingFunction: 'var(--ease-smooth)',
                    transitionDelay: '100ms',
                  }
            }
          >
            <ul className="flex flex-wrap gap-x-6 gap-y-3 md:flex-col md:gap-5">
              {content.about.markers.map((marker) => (
                <li key={marker} className="flex items-center gap-3 md:w-full md:max-w-[240px]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                  />
                  <span className="font-body text-sm font-medium text-text-on-light whitespace-nowrap">
                    {marker}
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden h-px flex-1 bg-cream-deep md:block"
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
