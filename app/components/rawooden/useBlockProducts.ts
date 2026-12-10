import { useQuery } from '@tanstack/react-query';
import {
  product,
  type ProductListFilters,
  type ProductsListSource,
} from '@salla.sa/twilight-theme-engine/api/product';
import { productsSource } from '../../lib/rwBlock';
import { blockLimit } from '../../lib/blockLimit';

/**
 * One products request for a whole block (Salla review rejects a request per
 * card). `field` is the block's `source: "products"` picker; `fallback` is the
 * source used when the merchant left it empty.
 */
export function useBlockProducts(
  field: unknown,
  options: { fallback?: ProductsListSource; limit?: unknown; defaultLimit?: number; filters?: ProductListFilters } = {}
) {
  const src = productsSource(field, options.fallback);
  const limit = blockLimit(options.limit) ?? options.defaultLimit ?? 10;
  const query = useQuery({
    ...product.queries.list({
      source: (src?.source ?? 'latest') as ProductsListSource,
      sourceValue: src?.sourceValue,
      perPage: limit,
      ...(options.filters && { filterable: true, filters: options.filters }),
    }),
    enabled: !!src,
  });
  const items = query.data?.items?.slice(0, limit) ?? [];
  return {
    items,
    hasSource: !!src,
    isLoading: !!src && query.isPending,
    isEmpty: !src || query.isError || (query.isSuccess && items.length === 0),
  };
}
