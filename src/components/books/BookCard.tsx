'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { Book } from '@/types';
import { formatPrice } from '@/lib/utils';
import { RatingStars } from './RatingStars';
import { BookCover } from './BookCover';
import { useCart } from '@/context/CartContext';

interface BookCardProps {
  book: Book;
  priority?: boolean;
}

export function BookCard({ book, priority = false }: BookCardProps) {
  const { addToCart, isInWishlist, toggleWishlist } = useCart();
  const wishlisted = isInWishlist(book.id);

  return (
    <article className="group relative flex flex-col justify-between bg-white border border-subtleBorder/70 rounded-sm p-4 transition-all duration-200 hover:border-parchment hover:shadow-card">
      <div>
        {/* Book Cover Container */}
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-stone-100 rounded-[2px] book-spine-shadow mb-4">
          <Link href={`/books/${book.id}`} className="block w-full h-full">
            <BookCover
              src={book.coverImage}
              alt={`Cover of ${book.title}`}
              title={book.title}
              author={book.author}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
              className="group-hover:scale-[1.02] transition-transform duration-300"
            />
          </Link>

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10 pointer-events-none">
            {book.editorsPick && (
              <span className="inline-block bg-burgundy text-paper text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-sm shadow-sm">
                Editor&apos;s Pick
              </span>
            )}
            {book.isNewArrival && !book.editorsPick && (
              <span className="inline-block bg-charcoal text-paper text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-sm shadow-sm">
                New Arrival
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(book.id);
            }}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm border border-subtleBorder flex items-center justify-center text-charcoal hover:text-burgundy transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-burgundy"
            aria-label={wishlisted ? `Remove ${book.title} from wishlist` : `Add ${book.title} to wishlist`}
          >
            <Heart
              className={`w-4 h-4 ${wishlisted ? 'fill-burgundy text-burgundy' : 'text-charcoal'}`}
            />
          </button>
        </div>

        {/* Category & Format */}
        <div className="flex items-center justify-between text-[11px] text-secondaryText uppercase tracking-wider mb-1.5">
          <span>{book.genre}</span>
          <span>{book.format}</span>
        </div>

        {/* Title */}
        <h3 className="font-serif text-lg text-charcoal font-normal leading-snug line-clamp-2 mb-1 group-hover:text-burgundy transition-colors">
          <Link href={`/books/${book.id}`}>
            {book.title}
          </Link>
        </h3>

        {/* Author */}
        <p className="text-sm text-secondaryText mb-2.5 line-clamp-1">
          {book.author}
        </p>

        {/* Rating */}
        <div className="mb-3">
          <RatingStars rating={book.rating} reviewCount={book.reviewCount} size="sm" />
        </div>
      </div>

      {/* Price & Add to Cart Action */}
      <div className="pt-3 border-t border-subtleBorder/60 flex items-center justify-between mt-auto">
        <div>
          <div className="text-base font-semibold text-charcoal">
            {formatPrice(book.price)}
          </div>
          {book.originalPrice && book.originalPrice > book.price && (
            <div className="text-xs text-secondaryText line-through">
              {formatPrice(book.originalPrice)}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => addToCart(book, 1)}
          disabled={book.stock <= 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm border border-charcoal text-charcoal hover:bg-burgundy hover:text-paper hover:border-burgundy disabled:opacity-40 disabled:pointer-events-none transition-colors"
          aria-label={`Add ${book.title} to cart`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>{book.stock <= 0 ? 'Out of Stock' : 'Add'}</span>
        </button>
      </div>
    </article>
  );
}
