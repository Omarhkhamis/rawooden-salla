import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { RwProductAccordion } from '../../../app/components/product/RwProductExtras';

const theme = vi.hoisted(() => ({ settings: {} as Record<string, unknown> }));
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({ useTwilight: () => ({ theme }) }));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k, locale: 'en' }),
}));
vi.mock('../../../app/components/product/ProductDetails', () => ({ ProductDescription: () => null }));
vi.mock('../../../app/components/product/ProductMetadata', () => ({ ProductMetadata: () => null }));
vi.mock('../../../app/lib/whatsapp', () => ({ useStoreWhatsApp: () => '', waLink: () => '' }));

const bare = { id: 1, name: 'Piece', description: '', has_metadata: false } as unknown as Product;

afterEach(() => {
  cleanup();
  theme.settings = {};
});

describe('RwProductAccordion care panel', () => {
  // A store whose merchant never saved the theme settings sends no `rw_product_care`.
  it('falls back to the locale care text when the setting is unset', () => {
    const { container } = render(<RwProductAccordion product={bare} />);
    expect(container.querySelector('.rw-acc summary')?.textContent).toBe('Caring for the piece');
    expect(container.querySelector('.rw-acc__text')?.textContent).toMatch(/dry cloth/);
  });

  it("shows the merchant's own text", () => {
    theme.settings = { rw_product_care: 'Keep dry.' };
    const { container } = render(<RwProductAccordion product={bare} />);
    expect(container.querySelector('.rw-acc__text')?.textContent).toBe('Keep dry.');
  });

  it('hides the panel when the merchant empties the setting', () => {
    theme.settings = { rw_product_care: '' };
    const { container } = render(<RwProductAccordion product={bare} />);
    expect(container.querySelector('.rw-acc')).toBeNull();
  });
});
