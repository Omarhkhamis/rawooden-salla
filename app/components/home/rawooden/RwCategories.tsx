import { memo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { category as categoryApi } from '@salla.sa/twilight-theme-engine/api/category';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Ornament, Rosette } from '../../rawooden/Decor';
import { RailArrows, RailTrack, SectionHead, useRail } from '../../rawooden/Rail';
import { categories, imageUrl, linkUrl, on, rows, text } from '../../../lib/rwBlock';

/**
 * `rw-categories` home block — "Shop by category": each category's image
 * standing on a soft Najdi rosette (it turns a little on hover), name and piece
 * count under it, in one scrolling row.
 *
 * Items come from, in order: the block's own custom items (image + title +
 * link, for hand-picked photos), else the categories picked in the editor, else
 * the store's top-level categories.
 * Styling: `04-components/rw-home.scss` (`.rw-cats`).
 */
interface Tile {
  key: string;
  name: string;
  url: string;
  image: string;
  count?: number;
}

export const RwCategories = memo(function RwCategories({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const { t } = useTranslation();
  const rail = useRail();

  const custom: Tile[] = rows(data.items, 'items')
    .map((get, i) => ({
      key: `c${i}`,
      name: text(get('title')),
      url: linkUrl(get('url')),
      image: imageUrl(get('image')),
    }))
    .filter((tile) => tile.name && tile.url);

  const picked: Tile[] = categories(data.categories).map((c, i) => ({
    key: `p${c.id ?? i}`,
    name: c.name ?? '',
    url: c.url ?? '',
    image: c.image ?? '',
    count: c.products_count,
  }));

  const needStore = !custom.length && !picked.length;
  const { data: storeCats } = useQuery({ ...categoryApi.queries.list(), enabled: needStore });
  const fromStore: Tile[] = needStore
    ? (storeCats ?? []).map((c) => ({
        key: `s${c.id}`,
        name: c.name,
        url: c.url,
        image: c.image ?? '',
        count: c.products_count,
      }))
    : [];

  const tiles = custom.length ? custom : picked.length ? picked : fromStore;
  const showCount = on(data.show_count);
  if (!tiles.length) return null;

  return (
    <div className="rw-wrap rw-sec rw-cats">
      <SectionHead
        title={text(data.title)}
        subtitle={text(data.subtitle)}
        viewAllUrl={linkUrl(data.display_all_url)}
        viewAllLabel={t('rw.cats.all', 'All categories')}
        arrows={<RailArrows state={rail.state} onPage={rail.page} />}
      />
      <RailTrack rail={rail} className="rw-cats__rail">
        {tiles.map((tile) => (
          <Link key={tile.key} to={tile.url} className="rw-ctl">
            <span className="rw-ctl__stage">
              <Rosette />
              {tile.image && (
                <Image src={tile.image} alt="" width={160} height={160} noWrapper objectFit="contain" />
              )}
            </span>
            <b>{tile.name}</b>
            {showCount && typeof tile.count === 'number' && tile.count > 0 && (
              <small>
                {tile.count} {t('rw.cats.pieces', 'pieces')}
              </small>
            )}
          </Link>
        ))}
      </RailTrack>
      {on(data.show_divider) && (
        <div className="rw-divider">
          <Ornament />
        </div>
      )}
    </div>
  );
});
