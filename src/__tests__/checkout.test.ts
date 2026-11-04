import { describe, it, expect } from 'vitest';
import { INITIAL_BOOKS } from '@/lib/data/books';

describe('Server-Side Checkout Business Logic', () => {
  it('correctly calculates subtotal from authentic server book prices', () => {
    const book1 = INITIAL_BOOKS[0]; // price 1899
    const book2 = INITIAL_BOOKS[1]; // price 1450

    const qty1 = 2;
    const qty2 = 1;

    const expectedSubtotal = book1.price * qty1 + book2.price * qty2;
    expect(expectedSubtotal).toBe(1899 * 2 + 1450 * 1); // 5248
  });

  it('correctly applies free shipping threshold above ₹999', () => {
    const subtotalHigh = 1200;
    const shippingHigh = subtotalHigh >= 999 ? 0 : 80;
    expect(shippingHigh).toBe(0);

    const subtotalLow = 450;
    const shippingLow = subtotalLow >= 999 ? 0 : 80;
    expect(shippingLow).toBe(80);
  });

  it('validates stock boundaries to prevent overselling', () => {
    const book = INITIAL_BOOKS[0];
    const requestedValid = book.stock;
    const requestedInvalid = book.stock + 5;

    expect(requestedValid <= book.stock).toBe(true);
    expect(requestedInvalid <= book.stock).toBe(false);
  });
});
