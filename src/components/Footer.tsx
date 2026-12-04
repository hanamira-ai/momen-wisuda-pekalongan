import { useId, useState } from 'react';
import { content } from '../data/content';
import { studioLogo } from '../data/images';
import { ownerData, valueOrPlaceholder } from '../data/ownerData';

function formatWhatsappDisplay(rawNumber: string): string {
  const digits = rawNumber.replace(/[^\d]/g, '');
  const local = digits.startsWith('62') ? `0${digits.slice(2)}` : digits;
  if (local.length === 12) {
    return `${local.slice(0, 4)} ${local.slice(4, 8)} ${local.slice(8)}`;
  }
  return local.replace(/(.{4})(?=.)/g, '$1 ');
}

export function Footer() {
  const [mapOpen, setMapOpen] = useState(false);
  const mapRegionId = useId();

  const whatsappDigits = ownerData.whatsappNumber
    ? ownerData.whatsappNumber.replace(/[^\d]/g, '')
    : null;
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : null;
  const whatsappDisplay = ownerData.whatsappNumber
    ? formatWhatsappDisplay(ownerData.whatsappNumber)
    : null;

  const instagramHandle = ownerData.instagramHandle
    ? ownerData.instagramHandle.replace(/^@/, '')
    : null;
  const instagramUrl = instagramHandle
    ? `https://www.instagram.com/${instagramHandle}/`
    : null;

  const mapQueryUrl = ownerData.mapQueryUrl;
  const mapEmbedSrc = ownerData.mapEmbedSrc;

  return (
    <footer
      data-surface="dark"
      className="border-t border-cream-deep/15 bg-canvas-deep px-5 py-20 text-text-on-dark sm:px-8 md:py-24"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-14">
        <div>
          <div aria-hidden="true" className="mb-8 h-px w-16 bg-cream-deep/50" />
          <p className="font-display text-4xl leading-[1.08] text-cream sm:text-5xl md:text-6xl">
            {content.footer.bigTextPrefix}
            <em className="italic">{content.footer.bigTextItalic}</em>
            {content.footer.bigTextSuffix}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-cream-deep/15 pt-8 sm:grid-cols-2 md:grid-cols-5">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
              {content.footer.labels.whatsapp}
            </span>
            {whatsappUrl && whatsappDisplay ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-fit items-center text-sm text-cream underline decoration-cream-deep/40 underline-offset-4 transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:text-cream-deep sm:min-h-0"
              >
                {whatsappDisplay}
              </a>
            ) : (
              <span className="text-sm italic text-text-secondary-on-dark">
                {valueOrPlaceholder(ownerData.whatsappNumber)}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
              {content.footer.labels.instagram}
            </span>
            {instagramUrl ? (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-fit items-center text-sm text-cream underline decoration-cream-deep/40 underline-offset-4 transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:text-cream-deep sm:min-h-0"
              >
                @{instagramHandle}
              </a>
            ) : (
              <span className="text-sm italic text-text-secondary-on-dark">
                {valueOrPlaceholder(ownerData.instagramHandle)}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
              {content.footer.labels.studio}
            </span>
            <img
              src={studioLogo.path}
              alt={studioLogo.alt}
              width={studioLogo.width}
              height={studioLogo.height}
              loading="lazy"
              decoding="async"
              className="mt-[3px] mb-0 h-[63px] w-auto max-w-full object-contain object-left"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
              {content.footer.labels.city}
            </span>
            <span className="text-sm text-cream">{content.footer.labels.city}</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
              {content.footer.labels.map}
            </span>

            {mapEmbedSrc || mapQueryUrl ? (
              <div className="flex flex-col items-start gap-2.5">
                {mapEmbedSrc && (
                  <button
                    type="button"
                    aria-expanded={mapOpen}
                    aria-controls={mapRegionId}
                    onClick={() => setMapOpen((prev) => !prev)}
                    className="inline-flex min-h-[44px] w-fit cursor-pointer items-center rounded-full border border-cream-deep/45 bg-transparent px-4 py-2 font-body text-sm font-medium text-cream whitespace-nowrap transition-[transform,border-color,background-color] duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:-translate-y-px hover:border-cream hover:bg-canvas"
                  >
                    {content.footer.mapActions.showMap}
                  </button>
                )}

                {mapQueryUrl && (
                  <a
                    href={mapQueryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-fit items-center text-sm text-cream underline decoration-cream-deep/40 underline-offset-4 transition-colors duration-[var(--duration-small)] ease-[var(--ease-smooth)] hover:text-cream-deep sm:min-h-0"
                  >
                    {content.footer.mapActions.openInMaps}
                  </a>
                )}
              </div>
            ) : (
              <span className="text-sm italic text-text-secondary-on-dark">
                {content.a11y.placeholder}
              </span>
            )}
          </div>
        </div>

        {mapOpen && mapEmbedSrc && (
          <div
            id={mapRegionId}
            className="overflow-hidden rounded-[24px] border border-cream-deep/25 bg-canvas"
          >
            <iframe
              src={mapEmbedSrc}
              title={content.footer.mapActions.iframeTitle}
              width="100%"
              height={320}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="block h-[320px] w-full rounded-[24px] border-0"
            />
          </div>
        )}

        <div className="border-t border-cream-deep/15 pt-6">
          <p className="font-label text-xs uppercase tracking-[0.12em] text-text-secondary-on-dark">
            {content.footer.endorsement}
          </p>
        </div>
      </div>
    </footer>
  );
}
