import { useEffect, useRef, type RefObject } from 'react';

export type ScrollProgressMode = 'sticky' | 'enter';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onProgress: (progress: number) => void,
  mode: ScrollProgressMode,
  enabled = true,
): void {
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled || typeof window === 'undefined') {
      return;
    }

    let docTop = 0;
    let elementHeight = 1;
    let viewportHeight = window.innerHeight || 1;
    let isInView = false;
    let isDirty = true;
    let rafId: number | null = null;
    let lastProgress: number | null = null;

    const refreshMetrics = () => {
      const rect = element.getBoundingClientRect();
      docTop = rect.top + window.scrollY;
      elementHeight = Math.max(1, rect.height);
      viewportHeight = window.innerHeight || 1;
      isDirty = true;
    };

    const computeProgress = (): number => {
      const currentTop = docTop - window.scrollY;

      if (mode === 'sticky') {
        const scrollable = Math.max(1, elementHeight - viewportHeight);
        return clamp(-currentTop / scrollable, 0, 1);
      }

      const elementCenter = currentTop + elementHeight * 0.5;
      const startCenter = 0.85 * viewportHeight + elementHeight * 0.5;
      const endCenter = 0.45 * viewportHeight;
      const span = Math.max(1, startCenter - endCenter);
      return clamp((startCenter - elementCenter) / span, 0, 1);
    };

    const flush = () => {
      rafId = null;
      if (!isInView || !isDirty) {
        return;
      }
      isDirty = false;
      const next = computeProgress();
      if (lastProgress === null || Math.abs(next - lastProgress) > 0.0005) {
        lastProgress = next;
        onProgressRef.current(next);
      }
    };

    const scheduleFrame = () => {
      isDirty = true;
      if (!isInView || rafId !== null) {
        return;
      }
      rafId = window.requestAnimationFrame(flush);
    };

    const handleScroll = () => {
      scheduleFrame();
    };

    const handleResize = () => {
      refreshMetrics();
      scheduleFrame();
    };

    refreshMetrics();

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        if (isInView) {
          refreshMetrics();
          scheduleFrame();
        }
      },
      { threshold: 0, rootMargin: '64px 0px' },
    );

    observer.observe(element);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        refreshMetrics();
        scheduleFrame();
      });
      resizeObserver.observe(element);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [ref, mode, enabled]);
}
