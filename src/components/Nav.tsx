import { useEffect, useRef, useState } from 'react';
import { content } from '../data/content';
import { brandLogo } from '../data/images';
import { ownerData } from '../data/ownerData';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function Nav() {
  const prefersReducedMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);

  const whatsappDigits = ownerData.whatsappNumber
    ? ownerData.whatsappNumber.replace(/[^\d]/g, '')
    : null;
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : null;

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
          className="group inline-flex shrink-0 items-center gap-2.5 font-display text-lg leading-none tracking-tight text-cream whitespace-nowrap transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:text-cream-deep sm:gap-3 sm:text-2xl"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-cream/55 bg-canvas shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-cream-deep)_18%,transparent)] transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] group-hover:border-cream sm:h-9 sm:w-9 sm:rounded-[9px]"
          >
            <img
              src={brandLogo.path}
              alt=""
              width={brandLogo.width}
              height={brandLogo.height}
              decoding="async"
              className="h-full w-full scale-[1.42] object-cover"
            />
          </span>
          <span>{content.nav.brand}</span>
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
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={content.nav.whatsappAriaLabel}
              title={content.nav.whatsappAriaLabel}
              className={`group relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream text-canvas shadow-[0_4px_14px_color-mix(in_srgb,var(--color-canvas-deep)_45%,transparent)] ${
                prefersReducedMotion
                  ? 'transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:bg-cream-deep'
                  : 'transition-[transform,background-color,box-shadow] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-1 hover:scale-105 hover:bg-cream-deep hover:shadow-[0_10px_24px_color-mix(in_srgb,var(--color-cream)_28%,transparent)]'
              }`}
            >
              {!prefersReducedMotion && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1 rounded-full border border-cream/0 transition-[transform,border-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] group-hover:scale-105 group-hover:border-cream/45"
                />
              )}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className={`h-5 w-5 ${
                  prefersReducedMotion
                    ? ''
                    : 'transition-transform duration-[var(--duration-small)] ease-[var(--ease-smooth)] group-hover:rotate-[-8deg] group-hover:scale-110'
                }`}
              >
                <path
                  d="M12 3.25a8.75 8.75 0 0 0-7.61 13.06L3.25 20.75l4.57-1.12A8.75 8.75 0 1 0 12 3.25Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.6 8.9c-.22-.48-.44-.49-.65-.5h-.55c-.19 0-.5.07-.76.36s-1 .98-1 2.38 1.02 2.76 1.17 2.95c.14.19 1.98 3.17 4.88 4.32 2.41.95 2.9.76 3.43.71.52-.05 1.69-.69 1.93-1.36.24-.67.24-1.24.17-1.36-.07-.12-.26-.19-.55-.33-.29-.15-1.69-.83-1.95-.93-.26-.09-.45-.14-.64.15-.19.28-.74.93-.9 1.12-.17.19-.33.21-.62.07-.29-.15-1.21-.45-2.3-1.42-.85-.76-1.43-1.7-1.6-1.98-.16-.29-.02-.44.13-.59.13-.13.29-.33.43-.5.14-.16.19-.28.29-.47.09-.19.04-.36-.02-.5-.07-.15-.63-1.54-.88-2.09Z"
                  fill="currentColor"
                />
              </svg>
            </a>
          )}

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
