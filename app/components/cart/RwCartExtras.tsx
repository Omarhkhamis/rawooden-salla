import { useState, type ReactNode, type RefObject } from 'react';
import { SallaPayments } from '@salla.sa/twilight-components-react/payments';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useStoreWhatsApp, waLink } from '../../lib/whatsapp';
import { localized } from '../../lib/rwBlock';
import { RwRelated } from '../rawooden/Related';

/**
 * Rawooden cart-page pieces (wired in `CartPage`): the store's payment methods
 * (`<salla-payments>`: only what the merchant enabled, with the SBC seal when
 * eligible) and the trust lines under the order summary, and the related row.
 * Styling: `04-components/rw-pages.scss`.
 */
export function RwCartTrust() {
  const { t, locale } = useTranslation();
  const { theme } = useTwilight();
  const number = useStoreWhatsApp();
  const shipText =
    localized((theme?.settings as Record<string, unknown> | undefined)?.rw_product_ship_text, locale) ??
    t('rw.pp.ship', 'Shipping to every city in the Kingdom, packed to protect the piece');

  return (
    <div className="rw-cart-trust">
      <SallaPayments className="rw-cart-trust__pay" />
      <div className="rw-pp-ship">
        {shipText && (
          <div>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
              <circle cx="7" cy="17.5" r="1.5" />
              <circle cx="17" cy="17.5" r="1.5" />
            </svg>
            {shipText}
          </div>
        )}
        <div>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <rect x="4" y="10" width="16" height="10" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          {t('rw.cart.secure', 'Secure payment through Salla')}
        </div>
        {number && (
          <div>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M20.5 12A8.5 8.5 0 0 1 8 19.5L3.5 20.5l1-4.3A8.5 8.5 0 1 1 20.5 12Z" />
            </svg>
            <a href={waLink(number)} target="_blank" rel="noopener noreferrer" className="rw-pp-ship__wa">
              {t('rw.cart.ask', 'A question before ordering? Talk to us on WhatsApp')}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

/** "You may also like" under the cart, related to the first piece in it. */
export function RwCartRelated({ productId }: { productId?: number }) {
  if (!productId) return null;
  return <RwRelated productId={productId} />;
}

/**
 * Phones and tablets: a bar pinned above the bottom tab bar with the total and
 * "Complete order", so checkout is one tap away under a long cart. Same submit
 * as the summary's button (engine `CartSummary`): every item form must be
 * valid (required options), then `salla.cart.submit()`.
 */
export function RwCartBar({
  total,
  itemsRef,
}: {
  total: ReactNode;
  itemsRef: RefObject<HTMLDivElement | null>;
}) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const forms = itemsRef.current?.querySelectorAll<HTMLFormElement>('form[id^="item-"]') ?? [];
    if (![...forms].every((form) => form.reportValidity())) {
      window.salla?.notify?.error?.(window.salla.lang.get('common.messages.required_fields'));
      return;
    }
    setBusy(true);
    try {
      await window.salla?.cart.submit();
    } catch {
      /* the SDK shows its own error */
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rw-cart-bar">
      <div className="rw-cart-bar__t">
        <b className="rw-price">{total}</b>
        <small>{t('rw.cart.total_tax', 'Total, tax included')}</small>
      </div>
      <button type="button" className="rw-btn rw-btn--dark" onClick={submit} disabled={busy} aria-busy={busy}>
        {t('pages.cart.complete_order', 'Complete Order')}
      </button>
    </div>
  );
}
