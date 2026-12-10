import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import type { ReactNode } from 'react';
import { ProductCard } from '../../../app/components/product/ProductCard';
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../../app/lib/productImage';

const wishlistState = { ids: [] as number[] };
const settings: Record<string, unknown> = {};

vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({
    has: (id: number) => wishlistState.ids.includes(id),
    toggle: (id: number) => {
      wishlistState.ids = wishlistState.ids.includes(id)
        ? wishlistState.ids.filter((x) => x !== id)
        : [...wishlistState.ids, id];
    },
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fallback?: string) => fallback ?? _k }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings }, currency: { code: 'SAR' } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useMoney', () => ({
  useMoney: () => ({ format: (n: unknown) => `${n} SAR` }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useHostAttributes', () => ({
  useHostAttributes: () => () => {},
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  Image: ({ src, alt }: { src?: string; alt: string }) => <img src={src} alt={alt} />,
}));

vi.mock('@salla.sa/twilight-components-react/add-product-button', () => ({
  SallaAddProductButton: (props: { productId: number; productStatus?: string }) => (
    <button type="button" data-testid="add" data-status={props.productStatus} />
  ),
}));

vi.mock('../../../app/lib/nativeBooking', () => ({ registerNativeBookingHook: () => {} }));

const base = {
  id: 42,
  name: 'Incense burner',
  url: '/p42',
  type: 'product',
  status: 'sale',
  price: 100,
  regular_price: 100,
  sale_price: null,
  is_on_sale: false,
  is_out_of_stock: false,
  image: { url: 'https://example.com/a.jpg' },
};

const card = (over: Record<string, unknown> = {}) =>
  render(<ProductCard product={{ ...base, ...over } as never} />);

beforeEach(() => {
  wishlistState.ids = [];
  for (const k of Object.keys(settings)) delete settings[k];
  cleanup();
});

describe('ProductCard (Rawooden)', () => {
  it('shows the placeholder for a product with no photo', () => {
    const { container } = card({ image: undefined });
    expect(container.querySelector('img')?.getAttribute('src')).toBe(PRODUCT_IMAGE_PLACEHOLDER);
  });

  it('shows the name, the price and the add button', () => {
    const { getByText, getByTestId } = card();
    expect(getByText('Incense burner')).toBeTruthy();
    expect(getByText('100 SAR')).toBeTruthy();
    expect(getByTestId('add').getAttribute('data-status')).toBe('sale');
  });

  it('tags a discount with its percent and strikes the regular price', () => {
    const { getByText, container } = card({ is_on_sale: true, sale_price: 75, regular_price: 100 });
    expect(getByText(/25%/)).toBeTruthy();
    expect(container.querySelector('del')?.textContent).toBe('100 SAR');
  });

  it('marks a sold-out piece and turns its button into notify-me', () => {
    const { container, getByTestId, getByText } = card({ is_out_of_stock: true });
    expect(container.querySelector('.rw-card')?.classList.contains('is-out')).toBe(true);
    expect(getByText('Out of stock')).toBeTruthy();
    expect(getByTestId('add').getAttribute('data-status')).toBe('out-and-notify');
  });

  it('keeps the plain status when the merchant turned notify-me off', () => {
    settings.notify_when_available_in_card = false;
    const { getByTestId } = card({ is_out_of_stock: true, status: 'out' });
    expect(getByTestId('add').getAttribute('data-status')).toBe('out');
  });

  it('sends a product with options to its page to choose a size', () => {
    const { queryByTestId, getByText } = card({ has_options: true });
    expect(queryByTestId('add')).toBeNull();
    expect(getByText('Choose size').closest('a')?.getAttribute('href')).toBe('/p42');
  });

  it('toggles the wishlist and reports it as pressed', () => {
    const { container, rerender } = card();
    const heart = container.querySelector('.rw-wish') as HTMLButtonElement;
    expect(heart.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(heart);
    rerender(<ProductCard product={{ ...base, id: 42 } as never} />);
    expect(wishlistState.ids).toContain(42);
    expect(heart.getAttribute('data-id')).toBe('42');
  });
});
