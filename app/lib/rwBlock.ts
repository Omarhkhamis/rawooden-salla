import type { Product } from '@salla.sa/twilight-theme-engine/types';
import type { ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';

/**
 * Helpers shared by the Rawooden home blocks (`app/components/home/rawooden`).
 * Block data comes from the theme editor, so every reader here is defensive:
 * a field can be missing, a string where a number was declared, or (for
 * collections) keyed with or without the collection prefix.
 */

/** A `variable-list` link: a URL string, or `{ url }` / `{ value }`. `''` and `'#'` count as no link. */
export function linkUrl(value: unknown): string {
  let url = '';
  if (typeof value === 'string') url = value;
  else if (Array.isArray(value)) return linkUrl(value[0]);
  else if (value && typeof value === 'object') {
    const v = value as { url?: unknown; value?: unknown };
    url = typeof v.url === 'string' ? v.url : typeof v.value === 'string' ? v.value : '';
  }
  url = url.trim();
  return url && url !== '#' ? url : '';
}

/** Plain text from a block field (multilanguage values arrive already resolved to a string). */
export function text(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number') return String(value);
  return '';
}

/** A number from a field that may arrive as a string. */
export function num(value: unknown, fallback: number): number {
  const n = typeof value === 'string' ? Number(value.trim()) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : fallback;
}

/** Default-on switch: only an explicit `false` turns it off. */
export function on(value: unknown): boolean {
  return value !== false && value !== 0 && value !== '0';
}

/** An image field: a URL string, or `{ url }`. */
export function imageUrl(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value === 'object' && typeof (value as { url?: unknown }).url === 'string') {
    return ((value as { url: string }).url || '').trim();
  }
  return '';
}

/**
 * Collection rows, with each key read both ways: `prefix.key` (how the editor
 * stores it) and `key` (how the home API usually sends it).
 */
export function rows(value: unknown, prefix: string): Array<(key: string) => unknown> {
  if (!Array.isArray(value)) return [];
  return value
    .filter((row): row is Record<string, unknown> => !!row && typeof row === 'object')
    .map((row) => (key: string) => row[key] ?? row[`${prefix}.${key}`]);
}

export interface ProductsField {
  source?: string;
  source_value?: number | number[] | string | null;
}

/**
 * A `source: "products"` picker as list params. It arrives either as a source
 * config (`{ source, source_value }`) or as the picked products themselves.
 * `fallback` is used when the merchant left it empty (e.g. `offers`).
 */
export function productsSource(
  field: unknown,
  fallback?: ProductsListSource
): { source: ProductsListSource; sourceValue?: number | number[] | string } | null {
  if (field && !Array.isArray(field) && typeof field === 'object' && 'source' in field) {
    const config = field as ProductsField;
    if (config.source) {
      return {
        source: config.source as ProductsListSource,
        sourceValue: config.source_value ?? undefined,
      };
    }
  }
  if (Array.isArray(field)) {
    const ids = (field as Array<Partial<Product> | number | string>)
      .map((p) => (typeof p === 'object' && p ? Number(p.id) : Number(p)))
      .filter((id) => Number.isFinite(id) && id > 0);
    if (ids.length) return { source: 'selected', sourceValue: ids };
  }
  return fallback ? { source: fallback } : null;
}

export interface CategoryItem {
  id?: number | string;
  id_?: number;
  name?: string;
  url?: string;
  image?: string;
  icon?: string;
  products_count?: number;
}

/** A `source: "categories"` picker: the picked categories as objects. */
export function categories(value: unknown): CategoryItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (c): c is CategoryItem => !!c && typeof c === 'object' && !!(c as CategoryItem).name
  );
}

/**
 * The category picked in a block's single `source: "categories"` field. The editor may send it as
 * a bare id, a `{ value }` option or a full category object (with `url`); accept
 * each, as a one-item array or on its own.
 */
export function pickedCategory(value: unknown): { id: number; url: string } | null {
  const first = Array.isArray(value) ? value[0] : value;
  if (first == null || first === '') return null;
  const obj = typeof first === 'object' ? (first as Record<string, unknown>) : null;
  const raw = obj ? (obj.id ?? obj.value ?? obj.id_) : first;
  const id = Number(raw);
  if (!Number.isFinite(id) || id <= 0) return null;
  return { id, url: obj && typeof obj.url === 'string' ? obj.url : '' };
}

/** The discount a product shows, as a whole percent (0 when not on sale). */
export function discountPercent(p: Pick<Product, 'is_on_sale' | 'sale_price' | 'regular_price' | 'price'>): number {
  if (!p.is_on_sale) return 0;
  const regular = Number(p.regular_price);
  const sale = Number(p.sale_price ?? p.price);
  if (!(regular > 0) || !(sale >= 0) || sale >= regular) return 0;
  return Math.round((1 - sale / regular) * 100);
}

/**
 * A multilanguage theme setting: a string, or `{ ar, en }` (then the visitor's
 * language, else the first non-empty value). `undefined` when the merchant never
 * saved it (so callers can fall back to a locale text); `''` when cleared.
 */
export function localized(value: unknown, locale: string): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'object') {
    const map = value as Record<string, unknown>;
    const own = map[locale];
    if (typeof own === 'string') return own.trim();
    const any = Object.values(map).find((v) => typeof v === 'string' && v.trim());
    return typeof any === 'string' ? any.trim() : '';
  }
  return '';
}
