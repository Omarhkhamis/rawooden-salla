import { useState } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import type { ProductListFilters } from '@salla.sa/twilight-theme-engine/api/product';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { BottomSheet } from '../../common';
import { ProductCard } from '../../product';
import { CardSkeletons } from '../../rawooden/ProductRail';
import type { Tier } from './RwBudget';
import { useBlockProducts } from '../../rawooden/useBlockProducts';

/** Price filter for a tier; `max` 0 means "and above". */
function priceFilter(tier: Tier): ProductListFilters {
  return tier.max > 0 ? { price: { min: tier.min, max: tier.max } } : { price: { min: tier.min } };
}

/** The full listing for a tier, with the same price filter the store's filters use. */
function tierUrl(tier: Tier) {
  const q = new URLSearchParams();
  q.set('filters[price][min]', String(tier.min));
  if (tier.max > 0) q.set('filters[price][max]', String(tier.max));
  return `/products?${q.toString()}`;
}

function TierProducts({ tier }: { tier: Tier }) {
  const { t } = useTranslation();
  const { items, isLoading, isEmpty } = useBlockProducts(null, {
    fallback: 'latest',
    defaultLimit: 8,
    filters: priceFilter(tier),
  });
  return (
    <>
      {(tier.name || tier.desc) && (
        <p className="rw-tier-head">
          {tier.name && <b>{tier.name}</b>}
          {tier.desc && <small>{tier.desc}</small>}
        </p>
      )}
      <div className="rw-tier-grid">
        {isLoading ? (
          <CardSkeletons count={4} />
        ) : isEmpty ? (
          <p className="rw-empty">{t('rw.budget.empty', 'No pieces in this range right now.')}</p>
        ) : (
          items.map((p) => <ProductCard key={p.id} product={p} layout="vertical" />)
        )}
      </div>
    </>
  );
}

export function RwBudgetSheet({
  open,
  onClose,
  tiers,
  title,
}: {
  open: boolean;
  onClose: () => void;
  tiers: Tier[];
  title: string;
}) {
  const { t } = useTranslation();
  const [active, setActive] = useState(Math.min(1, tiers.length - 1));
  const tier = tiers[active] ?? tiers[0];

  return (
    <BottomSheet open={open} onClose={onClose} title={title || t('rw.budget.title', 'Picks for your budget')} className="rw-sheet rw-sheet--wide">
      <div className="rw-tier-tabs" role="tablist">
        {tiers.map((x, i) => (
          <button
            key={`${x.label}${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={i === active ? 'is-on' : ''}
            onClick={() => setActive(i)}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div className="rw-tier-body" role="tabpanel">
        <TierProducts key={active} tier={tier} />
      </div>
      <div className="rw-tier-foot">
        <Link to={tierUrl(tier)} className="rw-btn rw-btn--dark rw-btn--block" onClick={onClose}>
          {t('rw.budget.view_all', 'View all pieces')}
        </Link>
      </div>
    </BottomSheet>
  );
}
