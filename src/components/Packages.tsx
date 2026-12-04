import { content } from '../data/content';
import { ownerData, type PackageData } from '../data/ownerData';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface PackagesProps {
  selectedPackage?: number | null;
  onSelectPackage?: (packageIndex: number) => void;
}

const FEATURED_PACKAGE_INDEX = 1;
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
}

function getPackageRows(pkg: PackageData): PackageSpecRow[] {
  const candidates: Array<{
    key: string;
    label: string;
    rawValue: string | number | null;
    format?: (val: string | number) => string;
  }> = [
    { key: 'duration', label: content.packages.rowLabels.duration, rawValue: pkg.duration },
    {
      key: 'photoCapture',
      label: content.packages.rowLabels.photoCapture,
      rawValue: pkg.photoCapture,
    },
    {
      key: 'editedPhotos',
      label: content.packages.rowLabels.editedPhotos,
      rawValue: pkg.editedPhotos,
      format: (val) => `${val} ${content.packages.units.editedPhotos}`,
    },
    { key: 'people', label: content.packages.rowLabels.people, rawValue: pkg.people },
    {
      key: 'spots',
      label: content.packages.rowLabels.spots,
      rawValue: pkg.spots,
      format: (val) => `${val} ${content.packages.units.spots}`,
    },
    {
      key: 'depositAmount',
      label: content.packages.rowLabels.deposit,
      rawValue: pkg.depositAmount,
      format: (val) => formatRupiah(Number(val)),
    },
    { key: 'bonus', label: content.packages.rowLabels.bonus, rawValue: pkg.bonus },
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

  const handleSelectPackage = (index: number) => {
    onSelectPackage?.(index);

    const orderSection = document.getElementById('pesan');
    if (orderSection) {
      orderSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const hasDelivery = !isMissingValue(ownerData.delivery) && !isEmptyString(ownerData.delivery);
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

          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
            <h2 className="font-display text-[clamp(36px,5vw,60px)] font-normal leading-[1.05] tracking-tight text-cream">
              {content.packages.title}
            </h2>
            <p className="max-w-sm font-body text-base leading-relaxed text-text-secondary-on-dark md:text-right">
              {content.packages.sub}
            </p>
          </div>
        </div>

        {/* Three-column package cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:mt-16 md:grid-cols-3 md:items-stretch md:gap-7 md:pt-4">
          {ownerData.packages.map((pkg, index) => {
            const isFeatured = index === FEATURED_PACKAGE_INDEX;
            const isSelected = selectedPackage === index;
            const rows = getPackageRows(pkg);
            const showName = !isEmptyString(pkg.name);
            const showPrice = pkg.price !== null && pkg.price !== undefined;

            return (
              <article
                key={index}
                className={`relative flex flex-col rounded-[24px] border p-6 sm:p-8 ${
                  isFeatured
                    ? 'border-cream-deep/65 bg-canvas-deep shadow-[0_24px_60px_color-mix(in_srgb,var(--color-canvas-deep)_65%,transparent)] md:-translate-y-4'
                    : 'border-cream-deep/20 bg-canvas-deep/55 shadow-[0_14px_36px_color-mix(in_srgb,var(--color-canvas-deep)_35%,transparent)]'
                } ${isSelected ? 'ring-2 ring-cream' : ''}`}
                style={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : {
                        opacity: entered ? 1 : 0,
                        transitionProperty: 'opacity',
                        transitionDuration: 'var(--duration-entrance)',
                        transitionTimingFunction: 'var(--ease-smooth)',
                        transitionDelay: `${100 + index * 90}ms`,
                      }
                }
              >
                {/* Featured badge on middle card */}
                {isFeatured && (
                  <div className="mb-5">
                    <span className="inline-flex items-center rounded-full bg-accent-lift px-3.5 py-1 font-label text-xs uppercase tracking-[0.12em] text-cream">
                      {content.packages.badge}
                    </span>
                  </div>
                )}

                {/* Package name and price rows */}
                {(showName || showPrice) && (
                  <div className="space-y-4 pb-6">
                    {showName && (
                      <div>
                        <p className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
                          {content.packages.rowLabels.name}
                        </p>
                        {!isMissingValue(pkg.name) ? (
                          <h3 className="mt-1.5 font-display text-3xl font-normal leading-[1.1] text-cream">
                            {pkg.name}
                          </h3>
                        ) : (
                          <p className="mt-1.5 font-body text-sm italic text-text-secondary-on-dark">
                            {content.a11y.placeholder}
                          </p>
                        )}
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
                  <dl className="divide-y divide-cream-deep/15 border-t border-cream-deep/20">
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
                          {row.displayValue === null
                            ? content.a11y.placeholder
                            : row.displayValue.split('\n').map((line, lineIdx) => (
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
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {/* Primary dark-section button: cream background, canvas text */}
                <div className="mt-auto pt-8">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectPackage(index)}
                    className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full bg-cream px-6 py-3 font-body text-sm font-medium text-canvas whitespace-nowrap transition-[transform,background-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:bg-cream-deep"
                  >
                    {content.packages.selectButton}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Delivery and supporting policy/add-on lines */}
        <ul
          className="mt-12 grid grid-cols-1 gap-4 border-t border-cream-deep/20 pt-8 md:mt-14 md:grid-cols-2 md:gap-x-10 md:gap-y-5"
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
          {hasDelivery && (
            <li className="font-body text-sm leading-relaxed text-cream md:col-span-2">
              {ownerData.delivery}
            </li>
          )}

          <li className="font-body text-sm leading-relaxed text-cream">
            {content.packages.lines.extraTimeLabel}{' '}
            {hasExtraTime ? (
              content.packages.lines.extraTimeValueTemplate
                .replace('{price}', formatRupiah(ownerData.extraTime!))
                .replace('{files}', String(ownerData.extraTimeFiles!))
            ) : (
              <span className="italic text-text-secondary-on-dark">
                {content.a11y.placeholder}
              </span>
            )}
          </li>

          <li className="font-body text-sm leading-relaxed text-cream">
            {content.packages.lines.printAndFrameLabel}{' '}
            {hasPrintInfo ? (
              ownerData.printInfo
            ) : (
              <span className="italic text-text-secondary-on-dark">
                {content.a11y.placeholder}
              </span>
            )}
          </li>

          <li className="font-body text-sm leading-relaxed text-cream md:col-span-2">
            {content.packages.lines.mua}
          </li>
        </ul>
      </div>
    </section>
  );
}
