import { useEffect, useId, useState } from 'react';
import { content, type FaqItem } from '../data/content';
import { ownerData, valueOrPlaceholder } from '../data/ownerData';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface ResolvedFaqAnswer {
  primaryText: string;
  primaryIsPlaceholder: boolean;
  secondaryPrefix?: string;
  secondaryValue: string | null;
  secondaryLineMuted?: boolean;
}

const priceFormatter = new Intl.NumberFormat('id-ID');

function formatRupiah(amount: number): string {
  return `${content.packages.units.currencyPrefix} ${priceFormatter.format(amount)}`;
}

function buildPackageDurationSummary(): string {
  const parts = ownerData.packages
    .filter((pkg) => pkg.name && pkg.duration)
    .map((pkg) => `${pkg.name}: ${pkg.duration}.`);
  return parts.join(' ');
}

function buildPackageDepositSummary(): string {
  const withDeposit = ownerData.packages.filter(
    (pkg) => pkg.name && pkg.depositAmount !== null && pkg.depositAmount !== undefined,
  );
  if (withDeposit.length === 0) return '';

  const uniqueAmounts = new Set(withDeposit.map((pkg) => pkg.depositAmount!));
  if (uniqueAmounts.size === 1) {
    return content.faq.depositUniformTemplate.replace(
      '{amount}',
      formatRupiah(withDeposit[0].depositAmount!),
    );
  }

  const parts = withDeposit.map((pkg) => `${pkg.name} ${formatRupiah(pkg.depositAmount!)}`);
  return `${content.faq.depositSummaryPrefix} ${parts.join(', ')}.`;
}

function resolveFaqAnswer(item: FaqItem): ResolvedFaqAnswer {
  if (item.mode === 'sessionDuration') {
    const summary = buildPackageDurationSummary();
    const extraTimeText =
      ownerData.extraTime !== null && ownerData.extraTime !== undefined
        ? content.faq.extraTimeValueTemplate.replace(
            '{price}',
            formatRupiah(ownerData.extraTime),
          )
        : null;

    return {
      primaryText: summary || content.a11y.placeholder,
      primaryIsPlaceholder: !summary,
      secondaryPrefix: content.faq.extraTimePrefix,
      secondaryValue: extraTimeText,
      secondaryLineMuted: false,
    };
  }

  if (item.mode === 'turnaround') {
    const hasDelivery =
      ownerData.delivery !== null && ownerData.delivery.trim() !== '';
    return {
      primaryText: hasDelivery ? ownerData.delivery! : content.a11y.placeholder,
      primaryIsPlaceholder: !hasDelivery,
      secondaryPrefix: content.faq.turnaroundPrefix,
      secondaryValue: ownerData.turnaround,
      secondaryLineMuted: true,
    };
  }

  if (item.mode === 'depositAndSchedule') {
    const depositSummary = buildPackageDepositSummary();
    return {
      primaryText: depositSummary || content.a11y.placeholder,
      primaryIsPlaceholder: !depositSummary,
      secondaryPrefix: content.faq.depositTermsPrefix,
      secondaryValue: ownerData.faqAnswers.depositAndReschedule,
      secondaryLineMuted: true,
    };
  }

  if (item.fixedAnswer !== undefined) {
    return {
      primaryText: item.fixedAnswer,
      primaryIsPlaceholder: false,
      secondaryValue: null,
    };
  }

  const rawValue = item.ownerDataKey ? ownerData.faqAnswers[item.ownerDataKey] : null;
  const isPlaceholder = rawValue === null || rawValue.trim() === '';
  return {
    primaryText: valueOrPlaceholder(rawValue),
    primaryIsPlaceholder: isPlaceholder,
    secondaryValue: null,
  };
}

interface FaqAccordionRowProps {
  item: FaqItem;
  isOpen: boolean;
  onToggle: (id: string) => void;
  prefersReducedMotion: boolean;
}

function FaqAccordionRow({
  item,
  isOpen,
  onToggle,
  prefersReducedMotion,
}: FaqAccordionRowProps) {
  const baseId = useId();
  const buttonId = `${baseId}-button`;
  const panelId = `${baseId}-panel`;

  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setRevealed(false);
      return;
    }

    if (prefersReducedMotion) {
      setRevealed(true);
      return;
    }

    setRevealed(false);
    let raf1 = 0;
    let raf2 = 0;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setRevealed(true);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [isOpen, prefersReducedMotion]);

  const answer = resolveFaqAnswer(item);
  const secondaryMissing =
    answer.secondaryValue === null || answer.secondaryValue.trim() === '';

  return (
    <div className="border-b border-cream-deep">
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => onToggle(item.id)}
          className="group flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-text-on-light transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:text-accent"
        >
          <span className="font-body text-base font-medium leading-snug sm:text-lg">
            {item.question}
          </span>

          <span
            aria-hidden="true"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cream-deep text-text-on-light group-hover:border-accent group-hover:text-accent ${
              prefersReducedMotion
                ? ''
                : 'transition-[transform,border-color,color] duration-[var(--duration-small)] ease-[var(--ease-smooth)]'
            }`}
            style={{
              transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path
                d="M7 2v10M2 7h10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </button>
      </h3>

      <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!isOpen}>
        <div
          className="space-y-2 pb-6 pr-10"
          style={
            prefersReducedMotion
              ? { opacity: 1, transform: 'none' }
              : {
                  opacity: revealed ? 1 : 0,
                  transform: revealed ? 'translateY(0)' : 'translateY(8px)',
                  transitionProperty: 'opacity, transform',
                  transitionDuration: 'var(--duration-small)',
                  transitionTimingFunction: 'var(--ease-smooth)',
                }
          }
        >
          <p
            className={
              answer.primaryIsPlaceholder
                ? 'font-body text-sm italic leading-relaxed text-text-on-light/75 sm:text-base'
                : 'font-body text-sm leading-relaxed text-text-on-light/90 sm:text-base'
            }
          >
            {answer.primaryText}
          </p>

          {answer.secondaryPrefix && (
            <p
              className={`font-body text-sm leading-relaxed sm:text-base ${
                answer.secondaryLineMuted ? 'text-text-on-light/75' : 'text-text-on-light/90'
              }`}
            >
              {answer.secondaryPrefix}{' '}
              {secondaryMissing ? (
                <span className="italic text-text-on-light/75">
                  {content.a11y.placeholder}
                </span>
              ) : (
                answer.secondaryValue
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  const prefersReducedMotion = useReducedMotion();
  const [sectionRef, sectionInView] = useInView<HTMLDivElement>({
    once: true,
    threshold: 0.1,
  });

  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());

  const entered = prefersReducedMotion || sectionInView;

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <section
      id="tanya"
      data-surface="light"
      className="bg-paper px-5 py-20 text-text-on-light sm:px-8 md:py-28"
    >
      <div ref={sectionRef} className="mx-auto w-full max-w-6xl">
        {/* Top divider line */}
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

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Header */}
          <div
            className="lg:col-span-4"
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
              {content.nav.links[3].label}
            </p>
            <h2 className="font-display text-[clamp(36px,4.5vw,56px)] font-normal leading-[1.06] tracking-tight text-text-on-light">
              {content.faq.title}
            </h2>
          </div>

          {/* Accordion list */}
          <div
            className="border-t border-cream-deep lg:col-span-8"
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
            {content.faq.items.map((item) => (
              <FaqAccordionRow
                key={item.id}
                item={item}
                isOpen={openIds.has(item.id)}
                onToggle={toggleItem}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
