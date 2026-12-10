import { useQuery } from '@tanstack/react-query';
import { category as categoryApi } from '@salla.sa/twilight-theme-engine/api/category';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { Category } from '@salla.sa/twilight-theme-engine/types';
import { RailTrack, useRail } from '../rawooden/Rail';

/**
 * Rawooden category page: a row of round sub-category pictures under the title
 * ("All" first). On a parent category it lists its children; on a category with
 * none it lists its siblings with the current one ringed. Built from the store's
 * category tree (one cached request), so it follows the merchant's menu.
 * Styling: `04-components/rw-pages.scss` (`.rw-subcats`).
 */
const matches = (c: Category, id: string) => String(c.id) === id || String(c.id_ ?? '') === id;

function children(c: Category): Category[] {
  return (c.sub_categories ?? c.items ?? []).filter((x) => x && x.name && x.url);
}

/** The category with this id, and its parent, anywhere in the tree. */
function locate(tree: Category[], id: string, parent: Category | null = null): { node: Category; parent: Category | null } | null {
  for (const c of tree) {
    if (matches(c, id)) return { node: c, parent };
    const found = locate(children(c), id, c);
    if (found) return found;
  }
  return null;
}

export function RwSubcategories({ categoryId }: { categoryId: string }) {
  const { t } = useTranslation();
  const rail = useRail();
  const { data: tree } = useQuery(categoryApi.queries.list());
  const hit = tree ? locate(tree, categoryId) : null;
  if (!hit) return null;

  const own = children(hit.node);
  const group = own.length ? hit.node : hit.parent;
  const list = group ? children(group) : [];
  if (!group || list.length < 2) return null;
  const activeId = own.length ? null : categoryId;

  return (
    <RailTrack rail={rail} className="rw-subcats" label={group.name}>
      <Link to={group.url} className={`rw-subc${activeId ? '' : ' is-on'}`} aria-current={activeId ? undefined : 'page'}>
        <span className="rw-subc__r rw-subc__r--all">{t('rw.cat.all', 'All')}</span>
        {t('rw.cat.all', 'All')}
      </Link>
      {list.map((c) => {
        const on = activeId !== null && matches(c, activeId);
        return (
          <Link key={c.id} to={c.url} className={`rw-subc${on ? ' is-on' : ''}`} aria-current={on ? 'page' : undefined}>
            <span className="rw-subc__r">
              {c.image ? <Image src={c.image} alt="" width={68} height={68} noWrapper objectFit="cover" /> : null}
            </span>
            {c.name}
          </Link>
        );
      })}
    </RailTrack>
  );
}
