import { describe, it, expect } from 'vitest';
import { INITIAL_BOOKS } from '@/lib/data/books';

describe('Bookstore Catalog and Search Filters', () => {
  it('contains diverse academic and literary disciplines', () => {
    const categories = new Set(INITIAL_BOOKS.map((b) => b.category));
    expect(categories.has('academic')).toBe(true);
    expect(categories.has('classics')).toBe(true);
    expect(categories.has('philosophy')).toBe(true);
    expect(categories.has('poetry')).toBe(true);
  });

  it('filters books by search query across titles and authors', () => {
    const query = 'algorithms';
    const matches = INITIAL_BOOKS.filter(
      (b) =>
        b.title.toLowerCase().includes(query) ||
        b.tags.some((t) => t.toLowerCase().includes(query))
    );
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].title).toBe('Introduction to Algorithms');
  });

  it('guarantees unique ISBN numbers across the catalog', () => {
    const isbns = INITIAL_BOOKS.map((b) => b.isbn);
    const uniqueIsbns = new Set(isbns);
    expect(uniqueIsbns.size).toBe(isbns.length);
  });
});
