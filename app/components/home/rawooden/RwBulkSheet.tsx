import { useId, useState, type FormEvent } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { BottomSheet } from '../../common';
import { waLink } from '../../../lib/whatsapp';

const PHONE = /^(05\d{8}|\+?9665\d{8})$/;

/** The wholesale / special order form; "Send" opens WhatsApp with the request written out. */
export function RwBulkSheet({
  open,
  onClose,
  title,
  lead,
  number,
  types = [],
  initialMsg = '',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  lead: string;
  number: string;
  types?: string[];
  /** Prefilled details, e.g. the product the request is about. */
  initialMsg?: string;
}) {
  const { t } = useTranslation();
  const id = useId();
  const [type, setType] = useState(types[0] ?? '');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState(initialMsg);
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/[\s-]/g, '');
    const err = !name.trim()
      ? t('rw.bulk.err_name', 'Please write your name.')
      : cleanPhone && !PHONE.test(cleanPhone)
        ? t('rw.bulk.err_phone', 'Please write a valid mobile number, e.g. 0551234567.')
        : !msg.trim()
          ? t('rw.bulk.err_msg', 'Please write your request details.')
          : '';
    setError(err);
    if (err) return;
    const lines = [
      `${t('rw.bulk.hello', 'Hello, I have a request')}${type ? `: ${type}` : ''}`,
      `${t('rw.bulk.name', 'Name')}: ${name.trim()}`,
      cleanPhone ? `${t('rw.bulk.phone', 'Mobile')}: ${cleanPhone}` : '',
      `${t('rw.bulk.details', 'Details')}: ${msg.trim()}`,
    ].filter(Boolean);
    window.open(waLink(number, lines.join('\n')), '_blank', 'noopener');
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose} title={title} className="rw-sheet">
      <form className="rw-form" noValidate onSubmit={submit}>
        {lead && <p className="rw-form__lead">{lead}</p>}
        {types.length > 0 && (
          <div className="rw-form__types" role="radiogroup" aria-label={t('rw.bulk.type', 'Request type')}>
            {types.map((x) => (
              <label key={x}>
                <input type="radio" name={`${id}-type`} value={x} checked={type === x} onChange={() => setType(x)} />
                <span>{x}</span>
              </label>
            ))}
          </div>
        )}
        <label className="rw-fld">
          <span>{t('rw.bulk.name', 'Name')}</span>
          <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="rw-fld">
          <span>{t('rw.bulk.phone', 'Mobile')}</span>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder="05xxxxxxxx"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <label className="rw-fld">
          <span>{t('rw.bulk.details', 'Details')}</span>
          <textarea rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} required />
        </label>
        <p className="rw-form__err" role="alert">
          {error}
        </p>
        <button type="submit" className="rw-btn rw-btn--wa rw-btn--block">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M20.5 12A8.5 8.5 0 0 1 8 19.5L3.5 20.5l1-4.3A8.5 8.5 0 1 1 20.5 12Z" />
          </svg>
          {t('rw.bulk.send_wa', 'Send via WhatsApp')}
        </button>
      </form>
    </BottomSheet>
  );
}
