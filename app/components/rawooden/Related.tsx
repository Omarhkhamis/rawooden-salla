import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { RailArrows, SectionHead, useRail } from './Rail';
import { ProductRail } from './ProductRail';
import { useBlockProducts } from './useBlockProducts';

/** "You may also like": the product's related products in the Rawooden rail (one request). */
export function RwRelated({ productId }: { productId: number }) {
  const { t } = useTranslation();
  const rail = useRail();
  const { items, isLoading, isEmpty } = useBlockProducts(
    { source: 'related', source_value: productId },
    { defaultLimit: 10 }
  );
  if (isEmpty) return null;
  const title = t('rw.pp.related', 'You may also like');
  return (
    <section className="rw-wrap rw-sec rw-pp-related">
      <SectionHead title={title} arrows={<RailArrows state={rail.state} onPage={rail.page} />} />
      <ProductRail rail={rail} items={items} isLoading={isLoading} label={title} />
    </section>
  );
}
