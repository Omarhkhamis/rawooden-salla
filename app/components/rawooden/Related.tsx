import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { RailArrows, SectionHead, useRail } from './Rail';
import { ProductRail } from './ProductRail';
import { useBlockProducts } from './useBlockProducts';

/**
 * "You may also like": the product's related products in the Rawooden rail.
 * When Salla returns none (no recommendations for the product, or the store's
 * plan has them off), it falls back to the product's own category, minus the
 * product itself. At most two requests per page, never one per card.
 */
export function RwRelated({ productId, categoryId }: { productId: number; categoryId?: number | string | null }) {
  const { t } = useTranslation();
  const rail = useRail();
  const related = useBlockProducts({ source: 'related', source_value: productId }, { defaultLimit: 10 });
  const useCategory = related.isEmpty && categoryId != null && categoryId !== '';
  const sameCategory = useBlockProducts(
    useCategory ? { source: 'categories', source_value: [Number(categoryId)] } : null,
    { defaultLimit: 11 }
  );
  const fromCategory = useCategory
    ? sameCategory.items.filter((p) => String(p.id) !== String(productId)).slice(0, 10)
    : [];
  const items = related.isEmpty ? fromCategory : related.items;
  const isLoading = related.isLoading || (useCategory && sameCategory.isLoading);
  if (!isLoading && items.length === 0) return null;
  const title = t('rw.pp.related', 'You may also like');
  return (
    <section className="rw-wrap rw-sec rw-pp-related">
      <SectionHead title={title} arrows={<RailArrows state={rail.state} onPage={rail.page} />} />
      <ProductRail rail={rail} items={items} isLoading={isLoading} label={title} />
    </section>
  );
}
