import { lazy, Suspense, useState, type ReactNode } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { useStoreWhatsApp, waLink } from '../../lib/whatsapp';
import { localized } from '../../lib/rwBlock';
import { ProductDescription } from './ProductDetails';
import { ProductMetadata } from './ProductMetadata';

/**
 * Rawooden product-page pieces (wired in `ProductPage`):
 *  - {@link RwProductAssist}: shipping line, "ask us on WhatsApp", and
 *    "need a quantity or a custom size? request a quote" (opens the wholesale
 *    form prefilled with the product);
 *  - {@link RwProductAccordion}: About the piece (description) · Specifications
 *    (Salla metadata) · Care (theme setting);
 * Styling: `04-components/rw-pages.scss`.
 */

const BulkSheet = lazy(() =>
  import('../home/rawooden/RwBulkSheet').then((m) => ({ default: m.RwBulkSheet }))
);

function settingsOf(theme: unknown): Record<string, unknown> {
  return ((theme as { settings?: Record<string, unknown> } | undefined)?.settings ?? {}) as Record<
    string,
    unknown
  >;
}

const TruckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.5" />
    <circle cx="17" cy="17.5" r="1.5" />
  </svg>
);
const ChatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M20.5 12A8.5 8.5 0 0 1 8 19.5L3.5 20.5l1-4.3A8.5 8.5 0 1 1 20.5 12Z" />
  </svg>
);
const CaseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

export function RwProductAssist({ product }: { product: Product }) {
  const { t, locale } = useTranslation();
  const { theme } = useTwilight();
  const settings = settingsOf(theme);
  const number = useStoreWhatsApp();
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);

  if (settings.rw_product_assist === false) return null;
  // The theme setting wins (empty hides the line); unset falls back to the locale text.
  const shipText =
    localized(settings.rw_product_ship_text, locale) ??
    t('rw.pp.ship', 'Shipping to every city in the Kingdom, packed to protect the piece');
  if (!shipText && !number) return null;

  const askText = `${t('rw.pp.ask_msg', 'Hello, I have a question about')}: ${product.name}\n${product.url}`;

  return (
    <div className="rw-pp-ship">
      {shipText && (
        <div>
          <TruckIcon />
          {shipText}
        </div>
      )}
      {number && (
        <div>
          <ChatIcon />
          <a href={waLink(number, askText)} target="_blank" rel="noopener noreferrer" className="rw-pp-ship__wa">
            {t('rw.pp.ask', 'Not sure about the size? Ask us on WhatsApp')}
          </a>
        </div>
      )}
      {number && (
        <div>
          <CaseIcon />
          <button
            type="button"
            className="rw-pp-ship__bulk"
            aria-haspopup="dialog"
            onClick={() => {
              setOpened(true);
              setOpen(true);
            }}
          >
            {t('rw.pp.bulk', 'Need a quantity or a custom size? Request a quote')}
          </button>
        </div>
      )}
      {opened && number && (
        <Suspense>
          <BulkSheet
            open={open}
            onClose={() => setOpen(false)}
            title={t('rw.pp.bulk_title', 'Wholesale & special orders')}
            lead={t('rw.pp.bulk_lead', 'Write your request and we will reply with a quote within a working day.')}
            number={number}
            initialMsg={`${t('rw.pp.regarding', 'Regarding')}: ${product.name}\n`}
          />
        </Suspense>
      )}
    </div>
  );
}

function Panel({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="rw-acc__item" open={open}>
      <summary>{title}</summary>
      <div className="rw-acc__bd">{children}</div>
    </details>
  );
}

export function RwProductAccordion({ product }: { product: Product }) {
  const { t, locale } = useTranslation();
  const { theme } = useTwilight();
  // The theme setting wins (empty hides the panel); unset — a store whose merchant never saved
  // the theme settings — falls back to the locale text, like the shipping line.
  const careText =
    localized(settingsOf(theme).rw_product_care, locale) ??
    t(
      'rw.pp.care_text',
      'Wipe it with a dry cloth and keep it away from water and long periods of direct sun. Oil the wood every few months to keep its colour.'
    );

  if (!product.description && !product.has_metadata && !careText) return null;

  return (
    <div className="rw-acc">
      {product.description && (
        <Panel title={t('rw.pp.about', 'About the piece')} open>
          <ProductDescription product={product} />
        </Panel>
      )}
      {product.has_metadata && (
        <Panel title={t('rw.pp.specs', 'Specifications')}>
          <ProductMetadata />
        </Panel>
      )}
      {careText && (
        <Panel title={t('rw.pp.care', 'Caring for the piece')}>
          {/* Merchant text from a theme setting: plain text, line breaks kept by CSS. */}
          <p className="rw-acc__text">{careText}</p>
        </Panel>
      )}
    </div>
  );
}
