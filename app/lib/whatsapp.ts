import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';

/**
 * A WhatsApp number as wa.me wants it (country code, digits only), from a
 * typed number ("0555 131 045", "+966555131045") or a link ("https://wa.me/966…").
 * Saudi local numbers (05xxxxxxxx) get the 966 prefix. Empty when nothing usable.
 */
export function waNumber(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const fromLink = raw.match(/(?:wa\.me\/|phone=)(\+?\d+)/);
  let digits = (fromLink ? fromLink[1] : raw).replace(/\D/g, '');
  if (/^05\d{8}$/.test(digits)) digits = `966${digits.slice(1)}`;
  if (/^5\d{8}$/.test(digits)) digits = `966${digits}`;
  if (digits.startsWith('00')) digits = digits.slice(2);
  return digits.length >= 8 ? digits : '';
}

/** wa.me link with an optional prefilled message. */
export function waLink(number: string, message?: string): string {
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

/**
 * The store's WhatsApp number: the theme setting `rw_whatsapp` if the merchant
 * typed one, else the store's own contact / social WhatsApp from Salla.
 */
export function useStoreWhatsApp(override?: unknown): string {
  const { store, theme } = useTwilight();
  return (
    waNumber(override) ||
    waNumber((theme?.settings as Record<string, unknown> | undefined)?.rw_whatsapp) ||
    waNumber(store?.contacts?.whatsapp) ||
    waNumber(store?.social?.whatsapp)
  );
}
