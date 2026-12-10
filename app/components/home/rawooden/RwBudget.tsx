import { lazy, memo, Suspense, useState } from 'react';
import { Image } from '@salla.sa/twilight-theme-engine/common';
import { num, rows, text } from '../../../lib/rwBlock';
import { useBlockProducts } from '../../rawooden/useBlockProducts';

/**
 * `rw-budget` home block — "Picks for your budget": one dark card with three
 * fanned product photos and a button. It opens a sheet (bottom sheet on phones,
 * a wide dialog on desktop) with one tab per price tier, eight pieces in that
 * range, and "View all pieces" to the full filtered listing — so the visitor
 * only leaves the home page if they ask to.
 *
 * Tiers (label, name, line, min, max) are a collection in the block.
 * Styling: `04-components/rw-home.scss` (`.rw-budget`, `.rw-tiers`).
 */
export interface Tier {
  label: string;
  name: string;
  desc: string;
  min: number;
  max: number;
}

const BudgetSheet = lazy(() => import('./RwBudgetSheet').then((m) => ({ default: m.RwBudgetSheet })));

export const RwBudget = memo(function RwBudget({ data }: { data: Record<string, unknown> }) {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const pics = useBlockProducts(data.preview_products, { fallback: 'best_selling', defaultLimit: 3 });

  const tiers: Tier[] = rows(data.tiers, 'tiers')
    .map((get) => ({
      label: text(get('label')),
      name: text(get('name')),
      desc: text(get('desc')),
      min: num(get('min'), 0),
      max: num(get('max'), 0),
    }))
    .filter((tier) => tier.label);

  if (!tiers.length) return null;

  const show = () => {
    setOpened(true);
    setOpen(true);
  };

  return (
    <div className="rw-wrap rw-sec">
      <button type="button" className="rw-budget" onClick={show} aria-haspopup="dialog">
        <span className="rw-budget__bg" aria-hidden="true" />
        <span className="rw-budget__pics" aria-hidden="true">
          {pics.items.slice(0, 3).map((p, i) => (
            <span key={p.id} className="rw-budget__ph" style={{ ['--n' as string]: i }}>
              <Image src={p.image?.url} alt="" width={150} height={150} aspectRatio="1/1" objectFit="contain" />
            </span>
          ))}
        </span>
        <span className="rw-budget__txt">
          {text(data.eyebrow) && <span className="rw-eyebrow">{text(data.eyebrow)}</span>}
          {text(data.title) && <b>{text(data.title)}</b>}
          {text(data.text) && <small>{text(data.text)}</small>}
          {text(data.button_text) && <span className="rw-btn rw-btn--gold">{text(data.button_text)}</span>}
        </span>
      </button>
      {opened && (
        <Suspense>
          <BudgetSheet open={open} onClose={() => setOpen(false)} tiers={tiers} title={text(data.title)} />
        </Suspense>
      )}
    </div>
  );
});
