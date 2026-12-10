import { memo, useEffect, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { RailArrows, useRail } from '../../rawooden/Rail';
import { Stars } from '../../rawooden/Decor';
import { useMotionAllowed } from '../../../hooks/useMotionAllowed';
import { linkUrl, num, on, rows, text } from '../../../lib/rwBlock';
import { ProductRail } from '../../rawooden/ProductRail';
import { useBlockProducts } from '../../rawooden/useBlockProducts';

/**
 * `rw-best-sellers` home block — "Most requested": a dark brown intro panel
 * (eyebrow, title, line, the store rating badge, and customer quotes that fade
 * one into the next every 4.5 s) with the row's arrows inside it, then the
 * products row. Products default to the store's best sellers.
 * Styling: `04-components/rw-home.scss` (`.rw-best`).
 */
const QUOTE_MS = 4500;

export const RwBestSellers = memo(function RwBestSellers({ data }: { data: Record<string, unknown> }) {
  const { t } = useTranslation();
  const rail = useRail();
  const { items, isLoading, isEmpty } = useBlockProducts(data.products, {
    fallback: 'best_selling',
    limit: data.limit,
    defaultLimit: 8,
  });

  const quotes = rows(data.quotes, 'quotes')
    .map((get) => ({ text: text(get('text')), name: text(get('name')) }))
    .filter((q) => q.text);

  const [active, setActive] = useState(0);
  const motion = useMotionAllowed();
  useEffect(() => {
    if (!motion || quotes.length < 2) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % quotes.length);
    }, QUOTE_MS);
    return () => window.clearInterval(id);
  }, [motion, quotes.length]);

  if (isEmpty) return null;

  const title = text(data.title);
  const rating = text(data.rating_value);
  const allUrl = linkUrl(data.display_all_url);

  return (
    <div className="rw-wrap rw-sec rw-best">
      <div className="rw-best__intro">
        <span className="rw-best__orn" aria-hidden="true" />
        <div className="rw-best__main">
          {text(data.eyebrow) && <span className="rw-best__eye">{text(data.eyebrow)}</span>}
          {title && <h2>{title}</h2>}
          {text(data.subtitle) && <p>{text(data.subtitle)}</p>}
          {rating && (
            <span className="rw-best__rate">
              <Stars value={num(rating, 5)} />
              <b>{rating}</b>
              {text(data.rating_label) && <small>{text(data.rating_label)}</small>}
            </span>
          )}
        </div>
        {quotes.length > 0 && (
          <div className="rw-best__quotes" aria-live="polite">
            {quotes.map((q, i) => (
              <figure key={i} className={i === active % quotes.length ? 'is-on' : ''} aria-hidden={i !== active % quotes.length}>
                <blockquote>«{q.text}»</blockquote>
                {q.name && <figcaption>{q.name}</figcaption>}
              </figure>
            ))}
          </div>
        )}
        <div className="rw-best__nav">
          <RailArrows state={rail.state} onPage={rail.page} />
        </div>
      </div>
      <ProductRail
        rail={rail}
        items={items}
        isLoading={isLoading}
        moreUrl={on(data.show_more_card) ? allUrl : ''}
        moreLabel={t('blocks.home.display_all', 'View all')}
        label={title || undefined}
      />
    </div>
  );
});
