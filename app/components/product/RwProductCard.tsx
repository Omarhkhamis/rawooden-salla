import { memo, useCallback, useEffect, useMemo } from 'react';
import { SallaAddProductButton } from '@salla.sa/twilight-components-react/add-product-button';
import { useHostAttributes } from '@salla.sa/twilight-theme-engine/hooks/useHostAttributes';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { discountPercent } from '../../lib/rwBlock';
import { registerNativeBookingHook } from '../../lib/nativeBooking';
import { withImageFallback } from '../../lib/productImage';

/**
 * Rawooden product card (registered as `product:card` in `app/router.tsx`, so
 * every engine list — category, search, offers, related, wishlist — uses it).
 *
 * The design's card: the photo shown whole (`contain`) on white with a thin
 * border, one corner tag (out of stock › discount % › the merchant's promotion
 * title or pre-order label), a heart, the category, a two-line name, the price
 * (sale + struck-through regular, or "from" for a starting price) and a
 * full-width button.
 *
 * The button is the engine's own `<salla-add-product-button>` so cart, options,
 * pre-order, booking/digital products and "notify me when available" keep
 * working exactly as Salla ships them. A product with options shows "Choose
 * size" and opens the product page instead (the design's quick-view flow).
 *
 * Never render the engine `ProductCard` here: it resolves `product:card` back to
 * this component (infinite loop).
 * Styling: `04-components/rw-card.scss`.
 */

export type RwCardLayout = 'vertical' | 'horizontal' | 'fullImage' | 'minimal' | 'special';

export interface RwProductCardProps {
  product: Product;
  layout?: RwCardLayout;
  className?: string;
  withShadow?: boolean;
  withQuantity?: boolean;
  withoutAddButton?: boolean;
  index?: number;
  imagePriority?: boolean;
  sizes?: string;
}

const SRCSET = [150, 300, 450, 600] as const;
const SIZES = '(min-width: 1080px) 25vw, (min-width: 760px) 33vw, 46vw';

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
    </svg>
  );
}

export const RwProductCard = memo(function RwProductCard({
  product: rawProduct,
  layout = 'vertical',
  className = '',
  withoutAddButton = false,
  imagePriority = false,
  sizes,
}: RwProductCardProps) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const { theme, currency } = useTwilight();
  const wishlist = useWishlist();
  const { product } = useMemo(() => withImageFallback(rawProduct), [rawProduct]);

  useEffect(() => {
    registerNativeBookingHook();
  }, []);

  const id = Number(product.id);
  const inWishlist = wishlist.has(id);
  const toggleWishlist = useCallback(() => wishlist.toggle(id), [wishlist, id]);

  const out = !!product.is_out_of_stock;
  const pct = discountPercent(product);
  const notifyInCard = theme?.settings?.notify_when_available_in_card !== false;
  const status =
    notifyInCard && out && product.type !== 'donating' && product.type !== 'financial_support'
      ? 'out-and-notify'
      : product.status;
  const chooseOptions = !out && !!product.has_options && product.type === 'product';
  const preorderLabel =
    typeof product.preorder?.label === 'string' ? (product.preorder.label as string) : '';

  const tag = out ? (
    <span className="rw-tag rw-tag--out">{t('pages.products.out_of_stock', 'Out of stock')}</span>
  ) : pct > 0 ? (
    <span className="rw-tag rw-tag--sale">
      {t('rw.card.discount', 'Save')} {pct}%
    </span>
  ) : preorderLabel || product.promotion_title ? (
    <span className="rw-tag">{preorderLabel || product.promotion_title}</span>
  ) : null;

  const priceOpts = { currency: currency?.code ?? product.currency };
  const canDonate = !!product.donation?.can_donate;
  const price = canDonate ? null : product.is_on_sale && product.sale_price ? (
    <span className="rw-price">
      {format(product.sale_price, priceOpts)}
      {product.regular_price ? <del>{format(product.regular_price, priceOpts)}</del> : null}
    </span>
  ) : product.starting_price ? (
    <span className="rw-price">
      <small className="rw-price__from">{t('rw.card.from', 'From')}</small>
      {format(product.starting_price, priceOpts)}
    </span>
  ) : (
    <span className="rw-price">{format(product.price, priceOpts)}</span>
  );

  const addRef = useHostAttributes({ fill: 'solid', width: 'wide', 'loader-position': 'center' });

  return (
    <article
      id={`product-card-${product.id}`}
      data-product-id={product.id}
      className={[
        'rw-card',
        's-product-card-entry',
        layout === 'horizontal' ? 'rw-card--horizontal' : 'rw-card--vertical',
        out && 'is-out',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="rw-card__media">
        <Link to={product.url} className="rw-card__ph" aria-label={product.name}>
          <Image
            src={product.image?.url}
            alt={product.image?.alt || product.name}
            width={300}
            height={300}
            aspectRatio="1/1"
            objectFit="contain"
            sizes={sizes ?? SIZES}
            srcSetWidths={SRCSET}
            priority={imagePriority}
          />
        </Link>
        {tag}
        <button
          type="button"
          className={`rw-wish s-product-card-wishlist-btn${inWishlist ? ' is-on s-product-card-wishlist-added' : ''}`}
          data-id={product.id}
          aria-pressed={inWishlist}
          aria-label={t('pages.wishlist.toggle', 'Add or remove to wishlist')}
          onClick={toggleWishlist}
        >
          <HeartIcon />
        </button>
      </div>

      <div className="rw-card__info">
        {product.category?.name && <span className="rw-card__cat">{product.category.name}</span>}
        <h3 className="rw-card__title">
          <Link to={product.url}>{product.name}</Link>
        </h3>
        <div className="rw-card__row">{price}</div>

        {!withoutAddButton &&
          (chooseOptions ? (
            <div className="rw-card__add">
              <Link to={product.url} className="rw-card__btn">
                {t('rw.card.choose_size', 'Choose size')}
              </Link>
            </div>
          ) : (
            <div className={`rw-card__add${out ? ' is-out' : ''}`}>
              <SallaAddProductButton
                ref={addRef}
                fill="solid"
                width="wide"
                productId={product.id}
                productStatus={status}
                productType={product.type}
                hasPreOrder={product.has_preorder_campaign}
              />
            </div>
          ))}
      </div>
    </article>
  );
});
