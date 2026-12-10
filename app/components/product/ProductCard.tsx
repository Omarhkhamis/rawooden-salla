import { RwProductCard, type RwProductCardProps } from './RwProductCard';

/**
 * The theme's product card, used by the theme's own blocks and pages. It is the
 * Rawooden card ({@link RwProductCard}), which is also registered as
 * `product:card` in `app/router.tsx` so the engine's lists render it too.
 */
export function ProductCard(props: RwProductCardProps) {
  return <RwProductCard {...props} />;
}
