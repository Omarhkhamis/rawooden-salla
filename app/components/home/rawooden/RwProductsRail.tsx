import { memo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { RailArrows, SectionHead, useRail } from '../../rawooden/Rail';
import { linkUrl, on, pickedCategory, text } from '../../../lib/rwBlock';
import { ProductRail } from '../../rawooden/ProductRail';
import { useBlockProducts } from '../../rawooden/useBlockProducts';

/**
 * `rw-products-rail` home block — a titled row of product cards with arrows, a
 * progress bar and a closing "View all" card. One block serves the design's
 * "Natural sculptures wall", "Najdi doors & heritage" and "Stones & crystal"
 * rows: the merchant picks the products by hand, or a category (`category`,
 * which wins and keeps the row current as products are added), and the
 * background (`plain`, or the warm `wall` gradient). "View all" defaults to the
 * picked category.
 * Styling: `04-components/rw-home.scss` (`.rw-rail-sec`).
 */
export const RwProductsRail = memo(function RwProductsRail({ data }: { data: Record<string, unknown> }) {
  const { t } = useTranslation();
  const rail = useRail();
  const cat = pickedCategory(data.category);
  const source = cat ? { source: 'categories', source_value: [cat.id] } : data.products;
  const { items, isLoading, isEmpty } = useBlockProducts(source, {
    fallback: 'latest',
    limit: data.limit,
    defaultLimit: 10,
  });
  if (isEmpty) return null;

  const title = text(data.title);
  const allUrl = linkUrl(data.display_all_url) || cat?.url || '';
  const bg = typeof data.background === 'string' ? data.background : Array.isArray(data.background) ? String((data.background[0] as { value?: string })?.value ?? '') : '';

  return (
    <div className={`rw-rail-sec rw-sec${bg === 'wall' ? ' rw-rail-sec--wall' : ''}`}>
      <div className="rw-wrap">
        <SectionHead
          title={title}
          subtitle={text(data.subtitle)}
          viewAllUrl={allUrl}
          arrows={<RailArrows state={rail.state} onPage={rail.page} />}
        />
        <ProductRail
          rail={rail}
          items={items}
          isLoading={isLoading}
          moreUrl={on(data.show_more_card) ? allUrl : ''}
          moreLabel={t('blocks.home.display_all', 'View all')}
          label={title || undefined}
        />
      </div>
    </div>
  );
});
