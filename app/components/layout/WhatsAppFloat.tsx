import { useEffect, useRef, useState } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useStoreWhatsApp, waLink } from '../../lib/whatsapp';

/**
 * Floating WhatsApp button (theme setting `rw_whatsapp_float`, on by default).
 * Phones: a round green button above the bottom bar that slides away while the
 * page scrolls and comes back when it stops, so it never covers card buttons.
 * Desktop: bottom corner with a "Contact us" label. Hidden when the store has
 * no WhatsApp number (theme setting `rw_whatsapp`, else the store's contacts).
 * Styling: `04-components/rw-chrome.scss` (`.rw-wa`).
 */
export function WhatsAppFloat() {
  const { theme } = useTwilight();
  const { t } = useTranslation();
  const number = useStoreWhatsApp();
  const [hidden, setHidden] = useState(false);
  const timer = useRef(0);
  const enabled = (theme?.settings as Record<string, unknown> | undefined)?.rw_whatsapp_float !== false;

  useEffect(() => {
    if (!enabled) return;
    const onScroll = () => {
      if (window.innerWidth >= 1024) return;
      setHidden(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setHidden(false), 650);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer.current);
    };
  }, [enabled]);

  if (!enabled || !number) return null;
  const label = t('rw.wa.contact', 'Contact us');

  return (
    <a
      className={`rw-wa${hidden ? ' is-hidden' : ''}`}
      href={waLink(number)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('rw.wa.aria', 'Contact us on WhatsApp')}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path
          fill="#fff"
          d="M16 3.2C9 3.2 3.3 8.8 3.3 15.8c0 2.4.7 4.7 1.9 6.7L3.2 28.8l6.5-2c1.9 1 4.1 1.6 6.3 1.6 7 0 12.7-5.7 12.7-12.6S23 3.2 16 3.2Zm0 22.9c-2 0-3.9-.6-5.6-1.6l-.4-.2-3.9 1.2 1.3-3.8-.3-.4a10.3 10.3 0 0 1-1.6-5.5c0-5.7 4.7-10.4 10.5-10.4s10.4 4.7 10.4 10.4S21.8 26.1 16 26.1Zm5.7-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.6 8.6 0 0 1-4.3-3.7c-.3-.6.3-.5.9-1.6.1-.2 0-.4 0-.5l-1-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.3 3.6 5.7 5 2.1.9 2.9 1 4 .8.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4Z"
        />
      </svg>
      <span>{label}</span>
    </a>
  );
}
