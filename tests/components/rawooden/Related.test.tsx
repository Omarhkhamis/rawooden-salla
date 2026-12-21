import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { RwRelated } from '../../../app/components/rawooden/Related';

type Result = { items: { id: number }[]; isLoading: boolean; isEmpty: boolean };
const calls = vi.hoisted(() => ({ list: [] as unknown[], results: {} as Record<string, Result> }));

vi.mock('../../../app/components/rawooden/useBlockProducts', () => ({
  useBlockProducts: (field: { source?: string } | null) => {
    calls.list.push(field);
    const key = field?.source ?? 'none';
    return calls.results[key] ?? { items: [], isLoading: false, isEmpty: true };
  },
}));
vi.mock('../../../app/components/rawooden/ProductRail', () => ({
  ProductRail: ({ items }: { items: { id: number }[] }) => (
    <ul>
      {items.map((p) => (
        <li key={p.id} data-id={p.id} />
      ))}
    </ul>
  ),
}));
vi.mock('../../../app/components/rawooden/Rail', () => ({
  useRail: () => ({ state: {}, page: () => {} }),
  RailArrows: () => null,
  SectionHead: ({ title }: { title: string }) => <h2>{title}</h2>,
}));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

const ids = (container: HTMLElement) =>
  [...container.querySelectorAll('li')].map((li) => Number(li.getAttribute('data-id')));

afterEach(() => {
  cleanup();
  calls.list = [];
  calls.results = {};
});

describe('RwRelated', () => {
  it("shows Salla's related products when there are some", () => {
    calls.results.related = { items: [{ id: 7 }, { id: 8 }], isLoading: false, isEmpty: false };
    const { container } = render(<RwRelated productId={1} categoryId={5} />);
    expect(ids(container)).toEqual([7, 8]);
    // No category request while related products exist.
    expect(calls.list.filter(Boolean).map((f) => (f as { source: string }).source)).toEqual(['related']);
  });

  it("falls back to the product's category, without the product itself", () => {
    calls.results.categories = {
      items: [{ id: 1 }, { id: 2 }, { id: 3 }],
      isLoading: false,
      isEmpty: false,
    };
    const { container } = render(<RwRelated productId={1} categoryId={5} />);
    expect(ids(container)).toEqual([2, 3]);
    expect(calls.list).toContainEqual({ source: 'categories', source_value: [5] });
  });

  it('renders nothing when neither source has products', () => {
    const { container } = render(<RwRelated productId={1} categoryId={null} />);
    expect(container.innerHTML).toBe('');
  });
});
