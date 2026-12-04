import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { content, type SpotId } from '../data/content';
import { ownerData, valueOrPlaceholder, type PackageId } from '../data/ownerData';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { buildLink, buildMessage } from '../lib/whatsapp';

export interface OrderProps {
  selectedSpot?: SpotId | null;
  selectedPackage?: PackageId | null;
  prefillTrigger?: number;
  onSpotChange?: (spot: SpotId | null) => void;
  onPackageChange?: (packageId: PackageId | null) => void;
}

type RequiredField = 'nama' | 'kampus' | 'tanggal';

const FALLBACK_SPOT_VALUE = 'fallback';
const priceFormatter = new Intl.NumberFormat('id-ID');

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatPackageOptionLabel(index: number): string {
  const pkg = ownerData.packages[index];
  if (!pkg) return content.a11y.placeholder;

  const name = valueOrPlaceholder(pkg.name);
  if (pkg.id === 'khusus' || pkg.price === null || pkg.price === undefined) {
    return `${name}, ${content.order.fields.package.negotiatedOptionSuffix}`;
  }

  const price = `${content.packages.units.currencyPrefix} ${priceFormatter.format(pkg.price)}`;
  return `${name}, ${price}`;
}

const inputBaseClass =
  'min-h-[44px] w-full rounded-[14px] border bg-paper px-4 py-2.5 font-body text-base text-text-on-light placeholder:text-text-on-light/75 transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)]';

export function Order({
  selectedSpot = null,
  selectedPackage = null,
  prefillTrigger = 0,
  onSpotChange,
  onPackageChange,
}: OrderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [sectionRef, sectionInView] = useInView<HTMLDivElement>({
    once: true,
    threshold: 0.1,
  });

  const baseId = useId();
  const namaId = `${baseId}-nama`;
  const namaErrorId = `${baseId}-nama-error`;
  const kampusId = `${baseId}-kampus`;
  const kampusErrorId = `${baseId}-kampus-error`;
  const tanggalId = `${baseId}-tanggal`;
  const tanggalErrorId = `${baseId}-tanggal-error`;
  const spotId = `${baseId}-spot`;
  const paketId = `${baseId}-paket`;
  const jumlahId = `${baseId}-jumlah`;
  const muaId = `${baseId}-mua`;
  const pilihId = `${baseId}-pilih`;
  const cetakId = `${baseId}-cetak`;
  const catatanId = `${baseId}-catatan`;

  const namaRef = useRef<HTMLInputElement | null>(null);
  const kampusRef = useRef<HTMLInputElement | null>(null);
  const tanggalRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const todayIso = useMemo(() => getLocalTodayIso(), []);
  const packageOptions = useMemo(
    () =>
      ownerData.packages.map((pkg, index) => ({
        id: pkg.id,
        label: formatPackageOptionLabel(index),
      })),
    [],
  );

  const [nama, setNama] = useState('');
  const [kampus, setKampus] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [spotValue, setSpotValue] = useState<string>(selectedSpot ?? FALLBACK_SPOT_VALUE);
  const [paketValue, setPaketValue] = useState<PackageId>(selectedPackage ?? 'ringkas');
  const [jumlah, setJumlah] = useState('');
  const [mua, setMua] = useState<string>(content.order.fields.mua.options[1]);
  const [pilih, setPilih] = useState<string>(content.order.fields.photoSelection.options[0]);
  const [cetak, setCetak] = useState<string>(content.order.fields.print.options[1]);
  const [catatan, setCatatan] = useState('');

  const [errors, setErrors] = useState<Partial<Record<RequiredField, string>>>({});
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');

  const lastPrefillTriggerRef = useRef(prefillTrigger);

  useEffect(() => {
    if (selectedSpot !== null) {
      setSpotValue(selectedSpot);
    }
  }, [selectedSpot]);

  useEffect(() => {
    if (selectedPackage !== null) {
      setPaketValue(selectedPackage);
    }
  }, [selectedPackage]);

  useEffect(() => {
    if (prefillTrigger === 0 || prefillTrigger === lastPrefillTriggerRef.current) {
      return;
    }
    lastPrefillTriggerRef.current = prefillTrigger;

    const firstEmpty =
      nama.trim() === ''
        ? namaRef.current
        : kampus.trim() === ''
          ? kampusRef.current
          : tanggal.trim() === ''
            ? tanggalRef.current
            : null;

    if (firstEmpty) {
      firstEmpty.focus({ preventScroll: true });
    }
  }, [prefillTrigger, nama, kampus, tanggal]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const hasWhatsappNumber =
    ownerData.whatsappNumber !== null && ownerData.whatsappNumber.trim() !== '';

  const buildCurrentMessage = () => {
    const resolvedSpot =
      spotValue === FALLBACK_SPOT_VALUE
        ? content.order.fields.spot.fallbackOption
        : (content.gallery.spots.find((s) => s.id === spotValue)?.name ??
          content.order.fields.spot.fallbackOption);

    const resolvedPackage =
      paketValue === 'khusus'
        ? content.order.fields.package.specialWhatsappValue
        : (packageOptions.find((opt) => opt.id === paketValue)?.label ??
          packageOptions[0]?.label ??
          '');

    return buildMessage({
      nama,
      kampus,
      tanggal,
      spot: resolvedSpot,
      paket: resolvedPackage,
      jumlah,
      mua,
      cetak,
      pilih,
      catatan,
    });
  };

  const validateRequired = (): boolean => {
    const nextErrors: Partial<Record<RequiredField, string>> = {};

    if (nama.trim() === '') {
      nextErrors.nama = content.order.error;
    }
    if (kampus.trim() === '') {
      nextErrors.kampus = content.order.error;
    }
    if (tanggal.trim() === '') {
      nextErrors.tanggal = content.order.error;
    }

    setErrors(nextErrors);

    if (nextErrors.nama) {
      namaRef.current?.focus();
      return false;
    }
    if (nextErrors.kampus) {
      kampusRef.current?.focus();
      return false;
    }
    if (nextErrors.tanggal) {
      tanggalRef.current?.focus();
      return false;
    }

    return true;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitSuccess(false);

    if (!validateRequired()) {
      return;
    }

    if (!hasWhatsappNumber || !ownerData.whatsappNumber) {
      return;
    }

    const message = buildCurrentMessage();
    const link = buildLink(ownerData.whatsappNumber, message);
    window.open(link, '_blank', 'noopener,noreferrer');
    setSubmitSuccess(true);
  };

  const handleCopyMessage = async () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }

    const message = buildCurrentMessage();

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(message);
      } else {
        const helper = document.createElement('textarea');
        helper.value = message;
        helper.setAttribute('readonly', '');
        helper.className = 'sr-only';
        document.body.appendChild(helper);
        helper.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(helper);
        if (!ok) {
          throw new Error('Copy command failed');
        }
      }
      setCopyState('copied');
      copyTimerRef.current = window.setTimeout(() => {
        setCopyState('idle');
      }, 2000);
    } catch {
      setCopyState('error');
    }
  };

  const entered = prefersReducedMotion || sectionInView;

  return (
    <section
      id="pesan"
      data-surface="light"
      className="bg-cream px-5 py-20 text-text-on-light sm:px-8 md:py-28"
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
          <p className="mb-4 font-label text-xs uppercase tracking-[0.12em] text-text-on-light/75">
            {content.order.label}
          </p>

          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
            <h2 className="font-display text-[clamp(36px,5vw,60px)] font-normal leading-[1.05] tracking-tight text-text-on-light">
              {content.order.title}
            </h2>
            <p className="max-w-sm font-body text-base leading-relaxed text-text-on-light/85 md:text-right">
              {content.order.sub}
            </p>
          </div>
        </div>

        {/* Two-column layout: form left, assurances right */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          {/* Form Column */}
          <div
            className="lg:col-span-7"
            style={
              prefersReducedMotion
                ? { opacity: 1, transform: 'translateY(0)' }
                : {
                    opacity: entered ? 1 : 0,
                    transform: entered ? 'translateY(0)' : 'translateY(16px)',
                    transitionProperty: 'opacity, transform',
                    transitionDuration: 'var(--duration-entrance)',
                    transitionTimingFunction: 'var(--ease-smooth)',
                    transitionDelay: '80ms',
                  }
            }
          >
            <form
              noValidate
              onSubmit={handleSubmit}
              className="rounded-[24px] border border-cream-deep bg-paper p-6 shadow-[0_18px_44px_color-mix(in_srgb,var(--color-canvas-deep)_8%,transparent)] sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Nama */}
                <div className="flex flex-col gap-2 sm:col-span-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label
                      htmlFor={namaId}
                      className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light"
                    >
                      {content.order.fields.name.label}
                    </label>
                    {errors.nama && (
                      <span
                        id={namaErrorId}
                        role="alert"
                        className="font-body text-xs font-medium text-accent"
                      >
                        {errors.nama}
                      </span>
                    )}
                  </div>
                  <input
                    ref={namaRef}
                    id={namaId}
                    name="nama"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder={content.order.fields.name.placeholder}
                    value={nama}
                    aria-invalid={errors.nama ? 'true' : undefined}
                    aria-describedby={errors.nama ? namaErrorId : undefined}
                    onChange={(event) => {
                      const next = event.target.value;
                      setNama(next);
                      setSubmitSuccess(false);
                      if (errors.nama && next.trim() !== '') {
                        setErrors((prev) => {
                          const { nama: _removed, ...rest } = prev;
                          return rest;
                        });
                      }
                    }}
                    className={`${inputBaseClass} ${
                      errors.nama
                        ? 'border-accent focus:border-accent'
                        : 'border-cream-deep focus:border-text-on-light'
                    }`}
                  />
                </div>

                {/* Kampus */}
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label
                      htmlFor={kampusId}
                      className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light"
                    >
                      {content.order.fields.campus.label}
                    </label>
                    {errors.kampus && (
                      <span
                        id={kampusErrorId}
                        role="alert"
                        className="font-body text-xs font-medium text-accent"
                      >
                        {errors.kampus}
                      </span>
                    )}
                  </div>
                  <input
                    ref={kampusRef}
                    id={kampusId}
                    name="kampus"
                    type="text"
                    required
                    autoComplete="organization"
                    placeholder={content.order.fields.campus.placeholder}
                    value={kampus}
                    aria-invalid={errors.kampus ? 'true' : undefined}
                    aria-describedby={errors.kampus ? kampusErrorId : undefined}
                    onChange={(event) => {
                      const next = event.target.value;
                      setKampus(next);
                      setSubmitSuccess(false);
                      if (errors.kampus && next.trim() !== '') {
                        setErrors((prev) => {
                          const { kampus: _removed, ...rest } = prev;
                          return rest;
                        });
                      }
                    }}
                    className={`${inputBaseClass} ${
                      errors.kampus
                        ? 'border-accent focus:border-accent'
                        : 'border-cream-deep focus:border-text-on-light'
                    }`}
                  />
                </div>

                {/* Tanggal wisuda */}
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label
                      htmlFor={tanggalId}
                      className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light"
                    >
                      {content.order.fields.date.label}
                    </label>
                    {errors.tanggal && (
                      <span
                        id={tanggalErrorId}
                        role="alert"
                        className="font-body text-xs font-medium text-accent"
                      >
                        {errors.tanggal}
                      </span>
                    )}
                  </div>
                  <input
                    ref={tanggalRef}
                    id={tanggalId}
                    name="tanggal"
                    type="date"
                    required
                    min={todayIso}
                    value={tanggal}
                    aria-invalid={errors.tanggal ? 'true' : undefined}
                    aria-describedby={errors.tanggal ? tanggalErrorId : undefined}
                    onChange={(event) => {
                      const next = event.target.value;
                      setTanggal(next);
                      setSubmitSuccess(false);
                      if (errors.tanggal && next.trim() !== '') {
                        setErrors((prev) => {
                          const { tanggal: _removed, ...rest } = prev;
                          return rest;
                        });
                      }
                    }}
                    className={`${inputBaseClass} ${
                      errors.tanggal
                        ? 'border-accent focus:border-accent'
                        : 'border-cream-deep focus:border-text-on-light'
                    }`}
                  />
                </div>

                {/* Spot yang kamu mau */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={spotId}
                    className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light"
                  >
                    {content.order.fields.spot.label}
                  </label>
                  <select
                    id={spotId}
                    name="spot"
                    value={spotValue}
                    onChange={(event) => {
                      const next = event.target.value;
                      setSpotValue(next);
                      setSubmitSuccess(false);
                      onSpotChange?.(next === FALLBACK_SPOT_VALUE ? null : (next as SpotId));
                    }}
                    className={`${inputBaseClass} border-cream-deep focus:border-text-on-light`}
                  >
                    {content.gallery.spots.map((spot) => (
                      <option key={spot.id} value={spot.id}>
                        {spot.name}
                      </option>
                    ))}
                    <option value={FALLBACK_SPOT_VALUE}>
                      {content.order.fields.spot.fallbackOption}
                    </option>
                  </select>
                  <p className="font-body text-xs leading-relaxed text-text-on-light/75">
                    {content.order.fields.spot.helperText}
                  </p>
                </div>

                {/* Paket */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={paketId}
                    className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light"
                  >
                    {content.order.fields.package.label}
                  </label>
                  <select
                    id={paketId}
                    name="paket"
                    value={paketValue}
                    onChange={(event) => {
                      const next = event.target.value as PackageId;
                      setPaketValue(next);
                      setSubmitSuccess(false);
                      onPackageChange?.(next);
                    }}
                    className={`${inputBaseClass} border-cream-deep focus:border-text-on-light`}
                  >
                    {packageOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {paketValue === 'pagi-siang' && (
                    <p className="font-body text-xs leading-relaxed text-text-on-light/75">
                      {content.order.fields.package.pagiSiangNote}
                    </p>
                  )}
                  {paketValue === 'khusus' && (
                    <p className="font-body text-xs leading-relaxed text-text-on-light/75">
                      {content.order.fields.package.khususNote}
                    </p>
                  )}
                </div>

                {/* Jumlah orang */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={jumlahId}
                    className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light"
                  >
                    {content.order.fields.people.label}
                  </label>
                  <input
                    id={jumlahId}
                    name="jumlah"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    placeholder="1"
                    value={jumlah}
                    onChange={(event) => {
                      setJumlah(event.target.value);
                      setSubmitSuccess(false);
                    }}
                    className={`${inputBaseClass} border-cream-deep focus:border-text-on-light`}
                  />
                </div>

                {/* Butuh MUA? */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={muaId}
                    className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light"
                  >
                    {content.order.fields.mua.label}
                  </label>
                  <select
                    id={muaId}
                    name="mua"
                    value={mua}
                    onChange={(event) => {
                      setMua(event.target.value);
                      setSubmitSuccess(false);
                    }}
                    className={`${inputBaseClass} border-cream-deep focus:border-text-on-light`}
                  >
                    {content.order.fields.mua.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Pilih foto untuk diedit */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={pilihId}
                    className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light"
                  >
                    {content.order.fields.photoSelection.label}
                  </label>
                  <select
                    id={pilihId}
                    name="pilih"
                    value={pilih}
                    onChange={(event) => {
                      setPilih(event.target.value);
                      setSubmitSuccess(false);
                    }}
                    className={`${inputBaseClass} border-cream-deep focus:border-text-on-light`}
                  >
                    {content.order.fields.photoSelection.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <p className="font-body text-xs leading-relaxed text-text-on-light/75">
                    {content.order.fields.photoSelection.helperText}
                  </p>
                </div>

                {/* Minat cetak dan bingkai? */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={cetakId}
                    className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light"
                  >
                    {content.order.fields.print.label}
                  </label>
                  <select
                    id={cetakId}
                    name="cetak"
                    value={cetak}
                    onChange={(event) => {
                      setCetak(event.target.value);
                      setSubmitSuccess(false);
                    }}
                    className={`${inputBaseClass} border-cream-deep focus:border-text-on-light`}
                  >
                    {content.order.fields.print.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Catatan */}
                <div className="flex flex-col gap-2 sm:col-span-2">
                  <label
                    htmlFor={catatanId}
                    className="font-label text-xs uppercase tracking-[0.12em] text-text-on-light"
                  >
                    {content.order.fields.notes.label}
                  </label>
                  <textarea
                    id={catatanId}
                    name="catatan"
                    rows={3}
                    placeholder={content.order.fields.notes.placeholder}
                    value={catatan}
                    onChange={(event) => {
                      setCatatan(event.target.value);
                      setSubmitSuccess(false);
                    }}
                    className={`${inputBaseClass} resize-y border-cream-deep focus:border-text-on-light`}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={!hasWhatsappNumber}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full bg-accent px-7 py-3 font-body text-sm font-medium text-cream whitespace-nowrap transition-[transform,background-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:w-auto sm:text-base"
                >
                  {content.order.buttons.submit}
                </button>

                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full border border-text-on-light/65 bg-transparent px-6 py-3 font-body text-sm font-medium text-text-on-light whitespace-nowrap transition-[transform,border-color,background-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:border-text-on-light hover:bg-cream sm:w-auto sm:text-base"
                >
                  {copyState === 'copied'
                    ? content.order.buttons.copied
                    : content.order.buttons.copy}
                </button>
              </div>

              {/* Feedback notes */}
              {!hasWhatsappNumber && (
                <p className="mt-4 font-body text-sm italic text-text-on-light/75">
                  {content.footer.labels.whatsapp}: {content.a11y.placeholder}
                </p>
              )}

              {submitSuccess && (
                <p
                  role="status"
                  className="mt-4 rounded-[14px] border border-cream-deep bg-cream px-4 py-3 font-body text-sm leading-relaxed text-text-on-light"
                >
                  {content.order.success}
                </p>
              )}

              {copyState === 'error' && (
                <p role="status" className="mt-4 font-body text-sm text-accent">
                  {content.order.buttons.copy}: {content.a11y.placeholder}
                </p>
              )}
            </form>
          </div>

          {/* Assurances Column */}
          <div
            className="lg:col-span-5"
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
            <ul className="divide-y divide-cream-deep border-y border-cream-deep">
              {content.order.assurances.map((assurance) => (
                <li key={assurance.title} className="py-6 first:pt-2 last:pb-2 lg:first:pt-0">
                  <div className="flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent"
                    />
                    <div>
                      <h3 className="font-display text-2xl font-normal leading-snug text-text-on-light">
                        {assurance.title}
                      </h3>
                      <p className="mt-1.5 font-body text-base leading-relaxed text-text-on-light/85">
                        {assurance.body}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
