import { Book } from '@/types';

export interface RecommendationResult {
  book: Book;
  score: number;
  reason: string;
}

/**
 * An explainable, content-based recommendation algorithm for Inklore.
 * Calculates similarity based on author lineage, discipline category,
 * genre, and thematic tags.
 */
export function getRecommendationsForBook(
  targetBook: Book,
  catalog: Book[],
  limit = 4
): RecommendationResult[] {
  const candidates = catalog.filter((b) => b.id !== targetBook.id);

  const scored: RecommendationResult[] = candidates.map((candidate) => {
    let score = 0;
    const reasons: string[] = [];

    // 1. Author lineage / exact match
    if (candidate.author.toLowerCase() === targetBook.author.toLowerCase()) {
      score += 45;
      reasons.push(`More by ${candidate.author}`);
    } else {
      // Check partial author overlap in multi-author books
      const targetAuthors = targetBook.author.split(',').map((a) => a.trim().toLowerCase());
      const candidateAuthors = candidate.author.split(',').map((a) => a.trim().toLowerCase());
      const sharedAuthors = targetAuthors.filter((a) => candidateAuthors.includes(a));
      if (sharedAuthors.length > 0) {
        score += 30;
        reasons.push(`Shared authorship`);
      }
    }

    // 2. Discipline Category Match
    if (candidate.category === targetBook.category) {
      score += 25;
      reasons.push(`Same discipline (${candidate.category})`);
    }

    // 3. Specific Genre Match
    if (candidate.genre.toLowerCase() === targetBook.genre.toLowerCase()) {
      score += 20;
      reasons.push(`Both explore ${candidate.genre}`);
    }

    // 4. Overlapping Thematic Tags
    const targetTags = new Set(targetBook.tags.map((t) => t.toLowerCase()));
    const matchingTags = candidate.tags.filter((t) => targetTags.has(t.toLowerCase()));
    if (matchingTags.length > 0) {
      const tagScore = Math.min(25, matchingTags.length * 8);
      score += tagScore;
      reasons.push(`Common themes: ${matchingTags.slice(0, 2).join(', ')}`);
    }

    // 5. Reading Format affinity
    if (candidate.format === targetBook.format) {
      score += 5;
    }

    // Prioritize highly-rated books if scores tie
    score += (candidate.rating || 0) * 2;

    const explanation =
      reasons.length > 0
        ? reasons.join(' • ')
        : `Curated recommendation for readers of ${targetBook.category}`;

    return {
      book: candidate,
      score,
      reason: explanation,
    };
  });

  // Sort descending by calculated score
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Recommendations based on a user's recent browsing or purchase history.
 */
export function getRecommendationsForUser(
  historyBookIds: string[],
  catalog: Book[],
  limit = 4
): RecommendationResult[] {
  if (!historyBookIds || historyBookIds.length === 0) {
    // Sensible fallback: top-rated editor's picks
    return catalog
      .filter((b) => b.editorsPick || b.rating >= 4.8)
      .slice(0, limit)
      .map((book) => ({
        book,
        score: 50,
        reason: "Editor's Choice & Scholarly Benchmark",
      }));
  }

  const historyBooks = catalog.filter((b) => historyBookIds.includes(b.id));
  const candidateScores = new Map<string, { book: Book; totalScore: number; reasons: Set<string> }>();

  historyBooks.forEach((seedBook) => {
    const similar = getRecommendationsForBook(seedBook, catalog, limit * 2);
    similar.forEach((item) => {
      if (historyBookIds.includes(item.book.id)) return; // don't recommend what they already have

      const existing = candidateScores.get(item.book.id);
      if (existing) {
        existing.totalScore += item.score;
        existing.reasons.add(item.reason);
      } else {
        candidateScores.set(item.book.id, {
          book: item.book,
          totalScore: item.score,
          reasons: new Set([item.reason]),
        });
      }
    });
  });

  const results: RecommendationResult[] = Array.from(candidateScores.values()).map(
    ({ book, totalScore, reasons }) => ({
      book,
      score: totalScore,
      reason: Array.from(reasons).slice(0, 2).join(' • '),
    })
  );

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
