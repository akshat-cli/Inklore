import { describe, it, expect } from 'vitest';
import { getRecommendationsForBook, getRecommendationsForUser } from '@/lib/recommendations/engine';
import { INITIAL_BOOKS } from '@/lib/data/books';

describe('Inklore Explainable Recommendation Engine', () => {
  it('returns relevant recommendations for an academic CS book', () => {
    const clrs = INITIAL_BOOKS.find((b) => b.id === 'algo-clrs-01')!;
    const recs = getRecommendationsForBook(clrs, INITIAL_BOOKS, 3);

    expect(recs).toHaveLength(3);
    // Should prioritize books in the same category or with shared tags (e.g. DDIA, Operating Systems)
    const recCategories = recs.map((r) => r.book.category);
    expect(recCategories).toContain('academic');

    // Each recommendation must carry an explainable reason
    recs.forEach((r) => {
      expect(r.reason).toBeTruthy();
      expect(r.score).toBeGreaterThan(0);
    });
  });

  it('excludes the seed book from its own recommendations', () => {
    const book = INITIAL_BOOKS[0];
    const recs = getRecommendationsForBook(book, INITIAL_BOOKS);

    const ids = recs.map((r) => r.book.id);
    expect(ids).not.toContain(book.id);
  });

  it('generates fallback recommendations for new users with no history', () => {
    const recs = getRecommendationsForUser([], INITIAL_BOOKS, 4);

    expect(recs).toHaveLength(4);
    recs.forEach((r) => {
      expect(r.reason).toContain("Editor's Choice");
    });
  });

  it('personalizes recommendations based on user reading history', () => {
    const history = ['phil-meditations-aurelius-09'];
    const recs = getRecommendationsForUser(history, INITIAL_BOOKS, 3);

    expect(recs).toHaveLength(3);
    // Should recommend Camus (Existentialism / Philosophy) over unrelated items
    const titles = recs.map((r) => r.book.title);
    expect(titles).toContain('The Myth of Sisyphus');
  });
});
