import { lazy, memo, Suspense, useState } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { linkUrl, rows, text } from '../../../lib/rwBlock';
import { useStoreWhatsApp } from '../../../lib/whatsapp';

/**
 * `rw-custom-orders` home block — "Wholesale & special orders": a cream card
 * with copy and a "Request a quote" button.
 *
 * The button goes to the block's link when the merchant set one (e.g. a contact
 * page). Otherwise it opens a short form (type, name, mobile, details) that
 * sends the request to the store's WhatsApp, prefilled. A theme cannot store
 * form submissions itself, so WhatsApp is the delivery channel.
 * Styling: `04-components/rw-home.scss` (`.rw-bulk`).
 */
const BulkSheet = lazy(() => import('./RwBulkSheet').then((m) => ({ default: m.RwBulkSheet })));

export const RwCustomOrders = memo(function RwCustomOrders({ data }: { data: Record<string, unknown> }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const number = useStoreWhatsApp(data.whatsapp);
  const url = linkUrl(data.button_url);
  const label = text(data.button_text) || t('rw.bulk.cta', 'Request a quote');
  const types = rows(data.types, 'types')
    .map((get) => text(get('label')))
    .filter(Boolean);

  if (!text(data.title)) return null;

  return (
    <div className="rw-wrap rw-sec">
      <div className="rw-bulk">
        <div className="rw-bulk__txt">
          {text(data.eyebrow) && <p className="rw-eyebrow rw-eyebrow--gold">{text(data.eyebrow)}</p>}
          <h2 className="rw-h2">{text(data.title)}</h2>
          {text(data.text) && <p>{text(data.text)}</p>}
        </div>
        {url ? (
          <Link to={url} className="rw-btn rw-btn--dark">
            {label}
          </Link>
        ) : number ? (
          <button
            type="button"
            className="rw-btn rw-btn--dark"
            aria-haspopup="dialog"
            onClick={() => {
              setOpened(true);
              setOpen(true);
            }}
          >
            {label}
          </button>
        ) : null}
      </div>
      {opened && number && (
        <Suspense>
          <BulkSheet
            open={open}
            onClose={() => setOpen(false)}
            title={text(data.title)}
            lead={text(data.form_lead)}
            number={number}
            types={types}
          />
        </Suspense>
      )}
    </div>
  );
});
