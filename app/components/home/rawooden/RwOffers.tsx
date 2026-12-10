import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { NajdiBand } from '../../rawooden/Decor';
import { RailArrows, useRail } from '../../rawooden/Rail';
import { discountPercent, linkUrl, on, text } from '../../../lib/rwBlock';
import { ProductRail } from '../../rawooden/ProductRail';
import { useBlockProducts } from '../../rawooden/useBlockProducts';

/**
 * `rw-offers` home block — the dark "Snap offers" band: Najdi border, a large
 * "up to N%" figure worked out from the biggest discount in the row, eyebrow +
 * title, round arrows and "All offers", then the products. Defaults to the
 * store's discounted products (`offers` source) and the `/offers` page.
 * Styling: `04-components/rw-home.scss` (`.rw-offers`).
 */
export const RwOffers = memo(function RwOffers({ data }: { data: Record<string, unknown> }) {
  const { t } = useTranslation();
  const rail = useRail();
  const { items, isLoading, isEmpty } = useBlockProducts(data.products, {
    fallback: 'offers',
    limit: data.limit,
    defaultLimit: 10,
  });
  if (isEmpty) return null;

  const max = items.reduce((m, p) => Math.max(m, discountPercent(p)), 0);
  const allUrl = linkUrl(data.display_all_url) || '/offers';
  const allLabel = text(data.display_all_text) || t('rw.offers.all', 'All offers');
  const title = text(data.title);

  return (
    <div className="rw-offers">
      <NajdiBand />
      <div className="rw-wrap">
        <div className="rw-offers__head">
          {on(data.show_max_discount) && max > 0 && (
            <p className="rw-offers__big">
              <span dir="ltr">{max}%</span>
              <small>{t('rw.offers.up_to', 'Discount up to')}</small>
            </p>
          )}
          <div className="rw-offers__title">
            {text(data.eyebrow) && <p className="rw-eyebrow">{text(data.eyebrow)}</p>}
            {title && <h2>{title}</h2>}
          </div>
          <div className="rw-offers__nav">
            <RailArrows state={rail.state} onPage={rail.page} />
            <Link to={allUrl} className="rw-lnk rw-lnk--gold">
              {allLabel}
            </Link>
          </div>
        </div>
        <ProductRail
          rail={rail}
          items={items}
          isLoading={isLoading}
          moreUrl={on(data.show_more_card) ? allUrl : ''}
          moreLabel={allLabel}
          label={title || undefined}
        />
      </div>
    </div>
  );
});
