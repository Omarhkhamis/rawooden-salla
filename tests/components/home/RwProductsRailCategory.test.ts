import { describe, it, expect } from 'vitest';
import { pickedCategory } from '../../../app/lib/rwBlock';

describe('rw-products-rail category field', () => {
  it('reads every shape the editor may send', () => {
    expect(pickedCategory([{ id: 666387811, name: 'X', url: 'https://s/c' }])).toEqual({
      id: 666387811,
      url: 'https://s/c',
    });
    expect(pickedCategory([{ value: '774502496', label: 'Y' }])).toEqual({ id: 774502496, url: '' });
    expect(pickedCategory(['1130595181'])).toEqual({ id: 1130595181, url: '' });
    expect(pickedCategory(1860031490)).toEqual({ id: 1860031490, url: '' });
  });

  it('is empty when nothing is picked', () => {
    expect(pickedCategory(undefined)).toBeNull();
    expect(pickedCategory([])).toBeNull();
    expect(pickedCategory('')).toBeNull();
    expect(pickedCategory([{ value: '' }])).toBeNull();
  });
});
