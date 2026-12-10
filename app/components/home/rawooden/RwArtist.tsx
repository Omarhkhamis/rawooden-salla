import { memo } from 'react';
import { ProductCard } from '../../product';
import { text } from '../../../lib/rwBlock';
import { CardSkeletons } from '../../rawooden/ProductRail';
import { useBlockProducts } from '../../rawooden/useBlockProducts';

/**
 * `rw-artist` home block — "Signed by an artist": a warm band with an eyebrow,
 * title and short note beside two (or more) product cards. The artist's name,
 * the copy and the pieces are all block fields.
 * Styling: `04-components/rw-home.scss` (`.rw-artist`).
 */
export const RwArtist = memo(function RwArtist({ data }: { data: Record<string, unknown> }) {
  const { items, isLoading, isEmpty } = useBlockProducts(data.products, {
    limit: data.limit,
    defaultLimit: 2,
  });
  if (isEmpty) return null;

  return (
    <div className="rw-artist rw-sec">
      <div className="rw-wrap rw-artist__in">
        <div className="rw-artist__txt">
          {text(data.eyebrow) && <p className="rw-eyebrow">{text(data.eyebrow)}</p>}
          {text(data.title) && <h2>{text(data.title)}</h2>}
          {text(data.text) && <p>{text(data.text)}</p>}
        </div>
        <div className="rw-artist__works">
          {isLoading ? (
            <CardSkeletons count={2} />
          ) : (
            items.map((p) => <ProductCard key={p.id} product={p} layout="vertical" />)
          )}
        </div>
      </div>
    </div>
  );
});
