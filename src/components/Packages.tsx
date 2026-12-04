import { useEffect, useState, type PointerEvent } from 'react';
import { content } from '../data/content';
import { ownerData, type PackageData, type PackageId } from '../data/ownerData';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface PackagesProps {
  selectedPackage?: PackageId | null;
  onSelectPackage?: (packageId: PackageId) => void;
}

const FEATURED_PACKAGE_ID: PackageId = 'pagi-siang';
const priceFormatter = new Intl.NumberFormat('id-ID');

function formatRupiah(amount: number): string {
  return `${content.packages.units.currencyPrefix} ${priceFormatter.format(amount)}`;
}

function isEmptyString(value: unknown): boolean {
  return typeof value === 'string' && value === '';
}

function isMissingValue(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

interface PackageSpecRow {
  key: string;
  label: string;
  displayValue: string | null;
  subNote?: string | null;
}

function getPackageRows(pkg: PackageData): PackageSpecRow[] {
  const candidates: Array<{
    key: string;
    label: string;
    rawValue: string | number | null | undefined;
    subNote?: string | null;
    format?: (val: string | number) => string;
  }> = [
    {
      key: 'duration',
      label: content.packages.rowLabels.duration,
      rawValue: pkg.duration ?? null,
      subNote: pkg.durationNote,
    },
    {
      key: 'photoCapture',
      label: content.packages.rowLabels.photoCapture,
      rawValue: ownerData.shootingValue,
      subNote: ownerData.shootingNote,
    },
    {
      key: 'editedPhotos',
      label: content.packages.rowLabels.editedPhotos,
      rawValue: pkg.editedPhotos ?? null,
      subNote: pkg.editedNote,
      format: (val) => `${val} ${content.packages.units.editedPhotos}`,
    },
    {
      key: 'peopleNote',
      label: content.packages.rowLabels.people,
      rawValue: pkg.peopleNote ?? null,
    },
    {
      key: 'depositAmount',
      label: content.packages.rowLabels.deposit,
      rawValue: pkg.depositAmount ?? null,
      format: (val) => formatRupiah(Number(val)),
    },
    {
      key: 'bonus',
      label: content.packages.rowLabels.bonus,
      rawValue: pkg.bonus ?? '',
    },
  ];

  const rows: PackageSpecRow[] = [];

  for (const item of candidates) {
    if (isEmptyString(item.rawValue)) {
      continue;
    }

    if (isMissingValue(item.rawValue)) {
      rows.push({
        key: item.key,
        label: item.label,
        displayValue: null,
        subNote: item.subNote,
      });
      continue;
    }

    const formatted = item.format ? item.format(item.rawValue) : String(item.rawValue);
    if (formatted === '') {
      continue;
    }

    rows.push({
      key: item.key,
      label: item.label,
      displayValue: formatted,
      subNote: item.subNote,
    });
  }

  return rows;
}

export function Packages({ selectedPackage = null, onSelectPackage }: PackagesProps) {
  const prefersReducedMotion = useReducedMotion();
  const [sectionRef, sectionInView] = useInView<HTMLDivElement>({
    once: true,
    threshold: 0.1,
  });

  const entered = prefersReducedMotion || sectionInView;
  const [entranceSettled, setEntranceSettled] = useState(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setEntranceSettled(true);
      return;
    }
    if (!entered) {
      return;
    }
    const timer = window.setTimeout(() => {
      setEntranceSettled(true);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [entered, prefersReducedMotion]);

  const handleSurfacePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || event.pointerType === 'touch') {
      return;
    }
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    el.style.setProperty('--spot-opacity', '1');
  };

  const handleSurfacePointerLeave = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--spot-opacity', '0');
  };

  const handleSelectPackage = (packageId: PackageId) => {
    onSelectPackage?.(packageId);

    const orderSection = document.getElementById('pesan');
    if (orderSection) {
      orderSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const pricedPackages = ownerData.packages.filter((pkg) => pkg.id !== 'khusus');
  const specialPackage = ownerData.packages.find((pkg) => pkg.id === 'khusus');

  const hasDeliveredNote =
    !isMissingValue(ownerData.deliveredNote) && !isEmptyString(ownerData.deliveredNote);
  const hasExtraTime =
    !isMissingValue(ownerData.extraTime) && !isMissingValue(ownerData.extraTimeFiles);
  const hasPrintInfo =
    !isMissingValue(ownerData.printInfo) && !isEmptyString(ownerData.printInfo);

  return (
    <section
      id="paket"
      data-surface="dark"
      className="bg-canvas px-5 py-20 text-text-on-dark sm:px-8 md:py-28"
    >
      <div ref={sectionRef} className="mx-auto w-full max-w-6xl">
        {/* Top divider line */}
        <div
          aria-hidden="true"
          className="mb-12 h-px w-full origin-left bg-cream-deep/25 md:mb-16"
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
          <p className="mb-4 font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
            {content.packages.label}
          </p>

          <h2 className="font-display text-[clamp(36px,5vw,60px)] font-normal leading-[1.05] tracking-tight text-cream">
            {content.packages.title}
          </h2>
        </div>

        {/* Three-column priced package cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:mt-16 md:grid-cols-3 md:items-stretch md:gap-7 md:pt-4">
          {pricedPackages.map((pkg, index) => {
            const isFeatured = pkg.id === FEATURED_PACKAGE_ID;
            const isSelected = selectedPackage === pkg.id;
            const rows = getPackageRows(pkg);
            const showLabel = !isMissingValue(pkg.label) && !isEmptyString(pkg.label);
            const showName = !isEmptyString(pkg.name);
            const showPrice = pkg.price !== null && pkg.price !== undefined;

            return (
              <article
                key={pkg.id}
                onPointerMove={handleSurfacePointerMove}
                onPointerLeave={handleSurfacePointerLeave}
                className={`group relative flex flex-col overflow-hidden rounded-[24px] border p-6 sm:p-8 ${
                  prefersReducedMotion
                    ? ''
                    : 'transition-[transform,border-color,box-shadow] duration-[var(--duration-small)] ease-[var(--ease-smooth)]'
                } ${
                  isFeatured
                    ? `border-cream-deep/65 bg-canvas-deep shadow-[0_24px_60px_color-mix(in_srgb,var(--color-canvas-deep)_65%,transparent)] md:-translate-y-4 ${
                        prefersReducedMotion
                          ? ''
                          : 'hover:-translate-y-1.5 hover:border-cream hover:shadow-[0_30px_72px_color-mix(in_srgb,var(--color-canvas-deep)_80%,transparent),0_0_0_1px_color-mix(in_srgb,var(--color-cream)_25%,transparent)] md:hover:-translate-y-[22px]'
                      }`
                    : `border-cream-deep/20 bg-canvas-deep/55 shadow-[0_14px_36px_color-mix(in_srgb,var(--color-canvas-deep)_35%,transparent)] ${
                        prefersReducedMotion
                          ? ''
                          : 'hover:-translate-y-1.5 hover:border-cream/65 hover:shadow-[0_22px_54px_color-mix(in_srgb,var(--color-canvas-deep)_65%,transparent),0_0_0_1px_color-mix(in_srgb,var(--color-cream)_18%,transparent)]'
                      }`
                } ${isSelected ? 'ring-2 ring-cream' : ''}`}
                style={
                  prefersReducedMotion || entranceSettled
                    ? undefined
                    : {
                        opacity: entered ? 1 : 0,
                        transitionProperty: 'opacity',
                        transitionDuration: 'var(--duration-entrance)',
                        transitionTimingFunction: 'var(--ease-smooth)',
                        transitionDelay: `${100 + index * 90}ms`,
                      }
                }
              >
                {!prefersReducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[var(--spot-opacity,0)] transition-opacity duration-[var(--duration-small)] ease-[var(--ease-smooth)]"
                    style={{
                      background:
                        'radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), color-mix(in srgb, var(--color-cream) 11%, transparent), transparent 65%)',
                    }}
                  />
                )}

                {/* Featured badge on middle card */}
                {isFeatured && (
                  <div className="relative z-10 mb-5">
                    <span className="inline-flex items-center rounded-full bg-accent-lift px-3.5 py-1 font-label text-xs uppercase tracking-[0.12em] text-cream">
                      {content.packages.badge}
                    </span>
                  </div>
                )}

                {/* Package label, name and price rows */}
                {(showLabel || showName || showPrice) && (
                  <div className="relative z-10 space-y-4 pb-6">
                    {(showLabel || showName) && (
                      <div>
                        {showLabel && (
                          <p className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                            {pkg.label}
                          </p>
                        )}
                        {showName &&
                          (!isMissingValue(pkg.name) ? (
                            <h3 className="mt-1.5 font-display text-3xl font-normal leading-[1.1] text-cream">
                              {pkg.name}
                            </h3>
                          ) : (
                            <p className="mt-1.5 font-body text-sm italic text-text-secondary-on-dark">
                              {content.a11y.placeholder}
                            </p>
                          ))}
                      </div>
                    )}

                    <div>
                      <p className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                        {content.packages.rowLabels.price}
                      </p>
                      {showPrice ? (
                        <p className="mt-1.5 font-display text-[34px] font-normal leading-none text-cream">
                          {formatRupiah(pkg.price!)}
                        </p>
                      ) : (
                        <p className="mt-1.5 font-body text-sm italic text-text-secondary-on-dark">
                          {content.a11y.placeholder}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Spec rows */}
                {rows.length > 0 && (
                  <dl className="relative z-10 divide-y divide-cream-deep/15 border-t border-cream-deep/20">
                    {rows.map((row) => (
                      <div key={row.key} className="flex flex-col gap-1 py-3.5">
                        <dt className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                          {row.label}
                        </dt>
                        <dd
                          className={
                            row.displayValue !== null
                              ? 'font-body text-sm font-medium text-cream'
                              : 'font-body text-sm italic text-text-secondary-on-dark'
                          }
                        >
                          {row.displayValue === null ? (
                            content.a11y.placeholder
                          ) : (
                            <>
                              {row.displayValue.split('\n').map((line, lineIdx) => (
                                <span
                                  key={lineIdx}
                                  className={
                                    lineIdx === 0
                                      ? 'block'
                                      : 'mt-0.5 block text-[13px] font-normal text-text-secondary-on-dark'
                                  }
                                >
                                  {line}
                                </span>
                              ))}
                              {row.subNote && (
                                <span className="mt-1 block text-[13px] font-normal leading-relaxed text-text-secondary-on-dark">
                                  {row.subNote}
                                </span>
                              )}
                            </>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {/* Primary dark-section button: cream background, canvas text */}
                <div className="relative z-10 mt-auto pt-8">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectPackage(pkg.id)}
                    className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full bg-cream px-6 py-3 font-body text-sm font-medium text-canvas whitespace-nowrap transition-[transform,background-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:bg-cream-deep"
                  >
                    {content.packages.selectButton}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Full-width outline banner for Sesi Khusus */}
        {specialPackage && (
          <div
            onPointerMove={handleSurfacePointerMove}
            onPointerLeave={handleSurfacePointerLeave}
            className={`group relative mt-8 overflow-hidden rounded-[24px] border border-cream-deep/40 bg-transparent p-6 sm:p-8 ${
              prefersReducedMotion
                ? ''
                : 'transition-[transform,border-color,box-shadow] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-1 hover:border-cream/75 hover:shadow-[0_20px_50px_color-mix(in_srgb,var(--color-canvas-deep)_55%,transparent),0_0_0_1px_color-mix(in_srgb,var(--color-cream)_18%,transparent)]'
            } ${selectedPackage === 'khusus' ? 'ring-2 ring-cream' : ''}`}
            style={
              prefersReducedMotion || entranceSettled
                ? undefined
                : {
                    opacity: entered ? 1 : 0,
                    transform: entered ? 'translateY(0)' : 'translateY(14px)',
                    transitionProperty: 'opacity, transform',
                    transitionDuration: 'var(--duration-entrance)',
                    transitionTimingFunction: 'var(--ease-smooth)',
                    transitionDelay: '200ms',
                  }
            }
          >
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[var(--spot-opacity,0)] transition-opacity duration-[var(--duration-small)] ease-[var(--ease-smooth)]"
                style={{
                  background:
                    'radial-gradient(520px circle at var(--spot-x, 50%) var(--spot-y, 50%), color-mix(in srgb, var(--color-cream) 10%, transparent), transparent 65%)',
                }}
              />
            )}
            <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-10">
              <div className="max-w-2xl space-y-2.5">
                {specialPackage.label && (
                  <p className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                    {specialPackage.label}
                  </p>
                )}
                <h3 className="font-display text-3xl font-normal leading-[1.1] text-cream">
                  {content.packages.specialBanner.title}
                </h3>
                <p className="font-body text-sm leading-relaxed text-cream sm:text-base">
                  {content.packages.specialBanner.body}
                </p>
                {specialPackage.depositNote && (
                  <p className="font-body text-[13px] leading-relaxed text-text-secondary-on-dark">
                    {content.packages.specialBanner.depositLabel} {specialPackage.depositNote}
                  </p>
                )}
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  aria-pressed={selectedPackage === 'khusus'}
                  onClick={() => handleSelectPackage('khusus')}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full border border-cream/80 bg-transparent px-7 py-3 font-body text-sm font-medium text-cream whitespace-nowrap transition-[transform,background-color,color,border-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:border-cream hover:bg-cream hover:text-canvas md:w-auto"
                >
                  {content.packages.specialBanner.button}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Supporting spot, delivery and add-on lines */}
        <ul
          className="mt-12 grid grid-cols-1 gap-x-8 gap-y-6 border-t border-cream-deep/20 pt-9 md:mt-14 md:grid-cols-6 md:gap-y-8"
          style={
            prefersReducedMotion
              ? { opacity: 1, transform: 'translateY(0)' }
              : {
                  opacity: entered ? 1 : 0,
                  transform: entered ? 'translateY(0)' : 'translateY(14px)',
                  transitionProperty: 'opacity, transform',
                  transitionDuration: 'var(--duration-entrance)',
                  transitionTimingFunction: 'var(--ease-smooth)',
                  transitionDelay: '220ms',
                }
          }
        >
          <li className="flex items-start gap-3.5 md:col-span-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream-deep/30 bg-canvas-deep/45 text-cream"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
                <circle cx="12" cy="11" r="2.2" />
              </svg>
            </span>
            <div>
              <p className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                {content.packages.lines.spotFreedomLabel}
              </p>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-cream">
                {content.packages.lines.spotFreedom}
              </p>
            </div>
          </li>

          {hasDeliveredNote && (
            <li className="flex items-start gap-3.5 border-t border-cream-deep/15 pt-6 md:col-span-3 md:border-t-0 md:pt-0">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream-deep/30 bg-canvas-deep/45 text-cream"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
                  <path d="M12 11v5" />
                  <path d="m9.5 13.5 2.5 2.5 2.5-2.5" />
                </svg>
              </span>
              <div>
                <p className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                  {content.packages.lines.deliveryLabel}
                </p>
                <p className="mt-1.5 font-body text-sm leading-relaxed text-cream">
                  {ownerData.deliveredNote}
                </p>
              </div>
            </li>
          )}

          <li className="flex items-start gap-3.5 border-t border-cream-deep/15 pt-6 md:col-span-2 md:pt-7">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream-deep/30 bg-canvas-deep/45 text-cream"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="8.5" />
                <path d="M12 7.5V12l3 2" />
              </svg>
            </span>
            <div>
              <p className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                {content.packages.lines.extraTimeLabel}
              </p>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-cream">
                {hasExtraTime ? (
                  content.packages.lines.extraTimeValueTemplate
                    .replace('{price}', formatRupiah(ownerData.extraTime!))
                    .replace('{files}', String(ownerData.extraTimeFiles!))
                ) : (
                  <span className="italic text-text-secondary-on-dark">
                    {content.a11y.placeholder}
                  </span>
                )}
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3.5 border-t border-cream-deep/15 pt-6 md:col-span-2 md:pt-7">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream-deep/30 bg-canvas-deep/45 text-cream"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
                <path d="m7.5 15.5 3.5-3.5 3 3 2-2 2.5 2.5" />
                <circle cx="9" cy="9" r="1.2" />
              </svg>
            </span>
            <div>
              <p className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                {content.packages.lines.printAndFrameLabel}
              </p>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-cream">
                {content.packages.lines.printAndFrameAvailablePrefix}{' '}
                {hasPrintInfo ? (
                  ownerData.printInfo
                ) : (
                  <span className="italic text-text-secondary-on-dark">
                    {content.a11y.placeholder}
                  </span>
                )}
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3.5 border-t border-cream-deep/15 pt-6 md:col-span-2 md:pt-7">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream-deep/30 bg-canvas-deep/45 text-cream"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3.5 13.9 8.6 19 10.5 13.9 12.4 12 17.5 10.1 12.4 5 10.5 10.1 8.6 12 3.5Z" />
                <path d="M18.5 16.5v3" />
                <path d="M17 18h3" />
              </svg>
            </span>
            <div>
              <p className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                {content.packages.lines.muaLabel}
              </p>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-cream">
                {content.packages.lines.mua}
              </p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
