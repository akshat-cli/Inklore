'use client';

import React, { useState, useEffect } from 'react';
import { Star, CheckCircle2, Trash2, MessageSquare, AlertCircle } from 'lucide-react';
import { Review } from '@/types';
import { INITIAL_REVIEWS } from '@/lib/data/reviews';
import { RatingStars } from './RatingStars';
import { formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface BookReviewsSectionProps {
  bookId: string;
  bookTitle: string;
}

const REVIEWS_STORAGE_KEY = 'inklore_custom_reviews_v1';

export function BookReviewsSection({ bookId, bookTitle }: BookReviewsSectionProps) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load reviews (initial + custom from localStorage)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(REVIEWS_STORAGE_KEY);
      const customReviews: Review[] = stored ? JSON.parse(stored) : [];
      const combined = [...INITIAL_REVIEWS, ...customReviews].filter(
        (r) => r.bookId === bookId
      );
      setReviews(combined);
    } catch {
      setReviews(INITIAL_REVIEWS.filter((r) => r.bookId === bookId));
    }
  }, [bookId]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!user) {
      setError('Please sign in or select a reader profile to share your review.');
      return;
    }

    if (!title.trim() || title.length < 3) {
      setError('Please provide a meaningful review title (at least 3 characters).');
      return;
    }

    if (!content.trim() || content.length < 10) {
      setError('Please share more details in your review (at least 10 characters).');
      return;
    }

    // Verify if user actually purchased this book in order history
    let hasPurchased = false;
    try {
      const storedOrders = localStorage.getItem('inklore_orders_v1');
      if (storedOrders) {
        const orders = JSON.parse(storedOrders);
        hasPurchased = orders.some((o: any) =>
          o.items?.some((it: any) => it.bookId === bookId)
        );
      }
    } catch {
      hasPurchased = false;
    }

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      bookId,
      userId: user.id,
      userName: user.name,
      rating,
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
      verifiedPurchase: hasPurchased,
      isEditorialSeed: false,
    };

    try {
      const stored = localStorage.getItem(REVIEWS_STORAGE_KEY);
      const customReviews: Review[] = stored ? JSON.parse(stored) : [];
      const updated = [newReview, ...customReviews];
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updated));

      setReviews((prev) => [newReview, ...prev]);
      setTitle('');
      setContent('');
      setRating(5);
      setSuccess('Your reader review has been published to the Inklore record.');
    } catch (err) {
      setError('Failed to persist review. Please try again.');
    }
  };

  const handleDeleteReview = (reviewId: string) => {
    try {
      const stored = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (stored) {
        const customReviews: Review[] = JSON.parse(stored);
        const filtered = customReviews.filter((r) => r.id !== reviewId);
        localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(filtered));
      }
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) {
      console.warn('Failed to delete review', err);
    }
  };

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 5;

  return (
    <section id="reviews-section" className="space-y-8 pt-10 border-t border-subtleBorder">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-burgundy">
            Scholarly & Reader Appraisals
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mt-1">
            Reviews for {bookTitle}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <RatingStars rating={averageRating} size="md" />
          <span className="text-xs text-secondaryText">
            Based on {reviews.length} authenticated {reviews.length === 1 ? 'review' : 'reviews'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* REVIEWS LIST */}
        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white border border-subtleBorder rounded-sm p-8 text-center text-secondaryText">
              <MessageSquare className="w-8 h-8 mx-auto text-stone-300 mb-2" />
              <p className="font-serif text-base text-charcoal">No written reviews yet</p>
              <p className="text-xs mt-1">Be the first reader to record an appraisal for this edition.</p>
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-subtleBorder p-5 rounded-sm space-y-3 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif font-medium text-sm text-charcoal">
                        {rev.userName}
                      </span>
                      {rev.isEditorialSeed ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-stone-600 bg-stone-100 border border-stone-200 px-2 py-0.5 rounded-full font-medium">
                          <span>Archival Seed Appraisal</span>
                        </span>
                      ) : rev.verifiedPurchase ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                          <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                          <span>Verified Purchaser</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] text-stone-500 bg-stone-50 border border-subtleBorder px-2 py-0.5 rounded-full font-medium">
                          <span>Community Reader</span>
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      {formatDate(rev.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <RatingStars rating={rev.rating} size="sm" showNumber={false} />
                    {user && user.id === rev.userId && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        className="p-1 text-stone-400 hover:text-rose-700 transition-colors ml-2"
                        title="Delete your review"
                        aria-label="Delete your review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h4 className="font-serif text-base font-normal text-charcoal">
                  {rev.title}
                </h4>

                <p className="text-xs sm:text-sm text-secondaryText leading-relaxed">
                  {rev.content}
                </p>
              </div>
            ))
          )}
        </div>

        {/* WRITE A REVIEW FORM */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-subtleBorder p-6 rounded-sm shadow-subtle space-y-4">
            <h3 className="font-serif text-lg text-charcoal">
              Submit Your Critical Appraisal
            </h3>
            <p className="text-xs text-secondaryText leading-relaxed">
              Share your insights on translation fidelity, scholarly utility, or literary power.
            </p>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-700" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-4">
              {/* Star Rating Picker */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-secondaryText mb-1.5">
                  Rating (1 to 5 Stars)
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 text-amber-500 hover:scale-110 transition-transform focus:outline-none"
                      aria-label={`Select ${star} stars`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          (hoverRating || rating) >= star
                            ? 'fill-amber-500 text-amber-500'
                            : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-medium text-charcoal ml-2">
                    {rating} out of 5
                  </span>
                </div>
              </div>

              {/* Review Title */}
              <div>
                <label
                  htmlFor="review-title"
                  className="block text-xs font-semibold uppercase tracking-wider text-secondaryText mb-1.5"
                >
                  Headline / Thesis
                </label>
                <input
                  id="review-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Essential reference for distributed systems"
                  className="w-full bg-paper/50 border border-subtleBorder rounded-sm py-2 px-3 text-xs text-charcoal focus:bg-white focus:border-burgundy focus:outline-none"
                  required
                />
              </div>

              {/* Review Content */}
              <div>
                <label
                  htmlFor="review-content"
                  className="block text-xs font-semibold uppercase tracking-wider text-secondaryText mb-1.5"
                >
                  Written Appraisal
                </label>
                <textarea
                  id="review-content"
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Discuss the rigor, pacing, commentary, or binding quality of this edition..."
                  className="w-full bg-paper/50 border border-subtleBorder rounded-sm py-2 px-3 text-xs text-charcoal focus:bg-white focus:border-burgundy focus:outline-none resize-none"
                  required
                />
              </div>

              {/* Author Attribution */}
              <div className="text-[11px] text-secondaryText bg-paper p-2.5 rounded-xs border border-subtleBorder">
                Publishing as: <strong className="text-charcoal">{user?.name || 'Guest'}</strong> ({user?.email || 'reader@inklore.com'})
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm shadow-subtle transition-colors"
              >
                Publish Reader Appraisal
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
