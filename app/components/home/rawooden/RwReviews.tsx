import { memo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Stars } from '../../rawooden/Decor';
import { RailArrows, RailTrack, SectionHead, useRail } from '../../rawooden/Rail';
import { num, rows, text } from '../../../lib/rwBlock';

/**
 * `rw-reviews` home block — "From our customers' homes": soft cards with gold
 * stars, the quote in the heading font, and the customer's name and city.
 * Reviews are a collection in the block (for the store's real Salla reviews,
 * add the built-in "Testimonials" block as well).
 * Styling: `04-components/rw-home.scss` (`.rw-revs`).
 */
export const RwReviews = memo(function RwReviews({ data }: { data: Record<string, unknown> }) {
  const rail = useRail();
  const { locale } = useTranslation();
  // Name and city in one caption, with the comma of the page's language.
  const sep = locale === 'ar' ? '، ' : ', ';
  const items = rows(data.items, 'items')
    .map((get) => ({
      text: text(get('text')),
      name: text(get('name')),
      city: text(get('city')),
      stars: num(get('stars'), 5),
    }))
    .filter((r) => r.text);

  if (!items.length) return null;

  return (
    <div className="rw-wrap rw-sec">
      <SectionHead title={text(data.title)} arrows={<RailArrows state={rail.state} onPage={rail.page} />} />
      <RailTrack rail={rail} className="rw-revs">
        {items.map((r, i) => (
          <figure key={i} className="rw-rev">
            <Stars value={r.stars} />
            <blockquote>{r.text}</blockquote>
            {(r.name || r.city) && <figcaption>{[r.name, r.city].filter(Boolean).join(sep)}</figcaption>}
          </figure>
        ))}
      </RailTrack>
    </div>
  );
});
