import { useEffect, useRef, useState } from 'react';
import { content } from '../data/content';

export function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (headerRef.current && target && !headerRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      data-surface="dark"
      className="sticky top-0 z-40 h-[var(--nav-height)] border-b border-cream-deep/20 bg-canvas-deep/90 text-text-on-dark backdrop-blur-md"
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="#hero"
          className="font-display text-lg leading-none tracking-tight text-cream whitespace-nowrap shrink-0 transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:text-cream-deep sm:text-2xl"
        >
          {content.nav.brand}
        </a>

        <nav
          aria-label={content.nav.brand}
          className="hidden items-center gap-7 min-[900px]:flex"
        >
          {content.nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-body text-sm font-normal text-text-secondary-on-dark whitespace-nowrap shrink-0 transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:text-cream"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={content.nav.cta.href}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-cream px-5 py-2 font-body text-sm font-medium text-text-on-light whitespace-nowrap shrink-0 transition-[transform,background-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:bg-cream-deep"
          >
            {content.nav.cta.label}
          </a>

          <button
            ref={toggleButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-sheet"
            aria-label={menuOpen ? content.a11y.closeMenu : content.a11y.openMenu}
            onClick={() => setMenuOpen((open) => !open)}
            className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-cream transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:bg-canvas min-[900px]:hidden"
          >
            <span aria-hidden="true" className="relative h-4 w-5">
              <span
                className="absolute left-0 top-0 h-[1.5px] w-5 bg-current transition-transform duration-[var(--duration-small)] ease-[var(--ease-smooth)]"
                style={{
                  transform: menuOpen
                    ? 'translateY(7px) rotate(45deg)'
                    : 'translateY(0) rotate(0deg)',
                }}
              />
              <span
                className="absolute left-0 top-[7px] h-[1.5px] w-5 bg-current transition-[transform,opacity] duration-[var(--duration-small)] ease-[var(--ease-smooth)]"
                style={{
                  opacity: menuOpen ? 0 : 1,
                  transform: menuOpen ? 'scaleX(0.4)' : 'scaleX(1)',
                }}
              />
              <span
                className="absolute left-0 top-[14px] h-[1.5px] w-5 bg-current transition-transform duration-[var(--duration-small)] ease-[var(--ease-smooth)]"
                style={{
                  transform: menuOpen
                    ? 'translateY(-7px) rotate(-45deg)'
                    : 'translateY(0) rotate(0deg)',
                }}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Phone menu sheet */}
      <div
        id="mobile-nav-sheet"
        aria-hidden={!menuOpen}
        className={`absolute left-0 right-0 top-full border-b border-cream-deep/20 bg-canvas-deep/95 px-5 py-6 backdrop-blur-md transition-[transform,opacity] duration-[var(--duration-small)] ease-[var(--ease-smooth)] min-[900px]:hidden ${
          menuOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-2 opacity-0'
        }`}
      >
        <nav aria-label={content.nav.brand} className="mx-auto flex max-w-6xl flex-col gap-1">
          {content.nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              tabIndex={menuOpen ? undefined : -1}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-xl px-3 font-body text-base text-cream transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:bg-canvas"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
