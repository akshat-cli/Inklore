'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Heart,
  ShoppingBag,
  CheckCircle,
  Truck,
  ShieldCheck,
  ArrowLeft,
  Plus,
  Minus,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { INITIAL_BOOKS } from '@/lib/data/books';
import { formatPrice } from '@/lib/utils';
import { RatingStars } from '@/components/books/RatingStars';
import { BookCard } from '@/components/books/BookCard';
import { BookCover } from '@/components/books/BookCover';
import { BookReviewsSection } from '@/components/books/BookReviewsSection';
import { useCart } from '@/context/CartContext';
import { getRecommendationsForBook } from '@/lib/recommendations/engine';

export default function BookDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const book = INITIAL_BOOKS.find((b) => b.id === id);

  const { addToCart, isInWishlist, toggleWishlist } = useCart();
  const [quantity, setQuantity] = useState(1);
  const wishlisted = book ? isInWishlist(book.id) : false;

  // Recommendations calculated by explainable engine
  const recommendations = book ? getRecommendationsForBook(book, INITIAL_BOOKS, 4) : [];

  if (!book) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl text-charcoal">Tome Not Found</h1>
        <p className="text-secondaryText text-sm">
          The requested book could not be found in our current archives.
        </p>
        <Link
          href="/books"
          className="inline-flex items-center gap-2 px-4 py-2 bg-charcoal text-paper text-xs uppercase tracking-wider font-medium rounded-sm hover:bg-burgundy transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Catalog</span>
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(book, quantity);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center space-x-2 text-xs text-secondaryText">
        <Link href="/" className="hover:text-charcoal transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/books" className="hover:text-charcoal transition-colors">
          Catalog
        </Link>
        <span>/</span>
        <Link
          href={`/books?category=${book.category}`}
          className="hover:text-charcoal capitalize transition-colors"
        >
          {book.category}
        </Link>
        <span>/</span>
        <span className="text-charcoal font-medium truncate max-w-[200px] sm:max-w-none">
          {book.title}
        </span>
      </nav>

      {/* Main Book Presentation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Book Cover & Badges */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="relative w-full max-w-sm aspect-[2/3] rounded-[3px] overflow-hidden book-spine-shadow bg-stone-100 border border-subtleBorder">
            <BookCover
              src={book.coverImage}
              alt={`Front cover of ${book.title}`}
              title={book.title}
              author={book.author}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              priority
            />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
              {book.editorsPick && (
                <span className="bg-burgundy text-paper text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-xs shadow-sm">
                  Editor&apos;s Choice
                </span>
              )}
              {book.isNewArrival && (
                <span className="bg-charcoal text-paper text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-xs shadow-sm">
                  New Arrival
                </span>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() => toggleWishlist(book.id)}
              className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm border border-subtleBorder flex items-center justify-center text-charcoal hover:text-burgundy transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-burgundy"
              aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              <Heart
                className={`w-5 h-5 ${wishlisted ? 'fill-burgundy text-burgundy' : 'text-charcoal'}`}
              />
            </button>
          </div>

          <div className="mt-4 text-[11px] text-stone-500 text-center font-light">
            Genuine physical edition &bull; Stored in temperature-controlled archive
          </div>
        </div>

        {/* Right: Book Details, Pricing, & Actions */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs uppercase tracking-widest font-semibold text-burgundy">
                {book.genre}
              </span>
              <span className="text-stone-300">•</span>
              <span className="text-xs text-secondaryText uppercase tracking-wider">
                {book.format} Edition
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl text-charcoal leading-tight">
              {book.title}
            </h1>

            {book.subtitle && (
              <p className="font-serif text-lg text-secondaryText mt-1 italic font-normal">
                {book.subtitle}
              </p>
            )}

            <p className="text-sm text-secondaryText mt-2">
              By <strong className="font-medium text-charcoal">{book.author}</strong>
            </p>
          </div>

          {/* Rating & Reviews Jump Link */}
          <div className="flex items-center gap-3 pb-4 border-b border-subtleBorder">
            <RatingStars rating={book.rating} reviewCount={book.reviewCount} size="md" />
            <a
              href="#reviews-section"
              className="text-xs text-burgundy hover:underline underline-offset-4"
            >
              Read Reader Reviews ({book.reviewCount})
            </a>
          </div>

          {/* Price & Stock */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-3xl font-bold text-charcoal">
                {formatPrice(book.price)}
              </span>
              {book.originalPrice && book.originalPrice > book.price && (
                <span className="text-sm text-secondaryText line-through">
                  {formatPrice(book.originalPrice)}
                </span>
              )}
              {book.originalPrice && book.originalPrice > book.price && (
                <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-xs">
                  Save {formatPrice(book.originalPrice - book.price)}
                </span>
              )}
            </div>
            <p className="text-[11px] text-secondaryText">Inclusive of all book distribution fees</p>
          </div>

          {/* Stock Availability */}
          <div>
            {book.stock > 0 ? (
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
                <CheckCircle className="w-4 h-4 text-emerald-700" />
                <span>
                  In Stock ({book.stock} copies available in central bookstore warehouse)
                </span>
              </div>
            ) : (
              <div className="text-xs font-medium text-rose-700">
                Out of Stock — Reprint requested
              </div>
            )}
          </div>

          {/* Description Excerpt */}
          <p className="text-sm text-secondaryText leading-relaxed">
            {book.description}
          </p>

          {/* Quantity Selector & Add to Cart */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="inline-flex items-center border border-charcoal/40 bg-white rounded-sm w-fit">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="p-2.5 text-charcoal hover:bg-stone-100 disabled:opacity-30 transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 text-sm font-semibold text-charcoal min-w-[36px] text-center">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(book.stock, q + 1))}
                disabled={quantity >= book.stock}
                className="p-2.5 text-charcoal hover:bg-stone-100 disabled:opacity-30 transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={book.stock <= 0}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-burgundy hover:bg-burgundy-hover text-paper text-sm uppercase tracking-wider font-semibold rounded-sm shadow-sm transition-colors disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Satchel</span>
            </button>
          </div>

          {/* Bookstore Guarantees */}
          <div className="pt-6 border-t border-subtleBorder grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-secondaryText">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-burgundy shrink-0" />
              <span>Free delivery on satchels over ₹999</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-burgundy shrink-0" />
              <span>Verified academic editions & bindings</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bibliographic Metadata & Author Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 border-t border-subtleBorder">
        {/* Bibliographic Details Table */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-serif text-xl text-charcoal">
            Bibliographic Specification
          </h3>
          <div className="bg-white border border-subtleBorder rounded-sm overflow-hidden">
            <dl className="divide-y divide-subtleBorder text-xs">
              <div className="p-3 grid grid-cols-3 bg-paper/30">
                <dt className="text-secondaryText font-medium">ISBN-13</dt>
                <dd className="col-span-2 text-charcoal font-mono">{book.isbn}</dd>
              </div>
              <div className="p-3 grid grid-cols-3">
                <dt className="text-secondaryText font-medium">Publisher</dt>
                <dd className="col-span-2 text-charcoal">{book.publisher}</dd>
              </div>
              <div className="p-3 grid grid-cols-3 bg-paper/30">
                <dt className="text-secondaryText font-medium">Publication Year</dt>
                <dd className="col-span-2 text-charcoal">{book.publishedYear}</dd>
              </div>
              <div className="p-3 grid grid-cols-3">
                <dt className="text-secondaryText font-medium">Page Count</dt>
                <dd className="col-span-2 text-charcoal">{book.pages} pages</dd>
              </div>
              <div className="p-3 grid grid-cols-3 bg-paper/30">
                <dt className="text-secondaryText font-medium">Language</dt>
                <dd className="col-span-2 text-charcoal">{book.language}</dd>
              </div>
              <div className="p-3 grid grid-cols-3">
                <dt className="text-secondaryText font-medium">Binding Format</dt>
                <dd className="col-span-2 text-charcoal">{book.format}</dd>
              </div>
              <div className="p-3 grid grid-cols-3 bg-paper/30">
                <dt className="text-secondaryText font-medium">Discipline</dt>
                <dd className="col-span-2 text-charcoal capitalize">{book.category}</dd>
              </div>
            </dl>
          </div>

          {/* Thematic Tags */}
          <div className="pt-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-secondaryText block mb-2">
              Thematic Descriptors
            </span>
            <div className="flex flex-wrap gap-1.5">
              {book.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/books?q=${encodeURIComponent(tag)}`}
                  className="px-2.5 py-1 bg-white border border-subtleBorder text-xs text-charcoal rounded-sm hover:border-burgundy hover:text-burgundy transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Author Bio Card */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-serif text-xl text-charcoal">
            About the Author
          </h3>
          <div className="bg-white border border-subtleBorder p-6 rounded-sm space-y-3">
            <div className="flex items-center gap-3 pb-3 border-b border-subtleBorder">
              <div className="w-10 h-10 rounded-full bg-parchment-light flex items-center justify-center text-charcoal font-serif text-lg font-bold">
                {book.author.charAt(0)}
              </div>
              <div>
                <h4 className="font-serif text-base text-charcoal font-medium">
                  {book.author}
                </h4>
                <p className="text-xs text-secondaryText">Scholarly Author & Creator</p>
              </div>
            </div>
            <p className="text-xs text-secondaryText leading-relaxed">
              {book.authorBio ||
                `${book.author} is a celebrated creator known for distinguished contributions to ${book.genre} and scholarly research.`}
            </p>
          </div>
        </div>
      </div>

      {/* EXPLAINABLE CONTENT-BASED RECOMMENDATIONS */}
      <section className="space-y-6 pt-10 border-t border-subtleBorder">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-burgundy">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Algorithmic Affinity</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-charcoal mt-1">
              Readers Who Explored This Also Appreciated
            </h2>
          </div>
          <p className="text-xs text-secondaryText mt-1 sm:mt-0 font-light">
            Ranked by author lineage, discipline category, and thematic overlap
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommendations.map(({ book: recBook, reason }) => (
            <div key={recBook.id} className="flex flex-col">
              <BookCard book={recBook} />
              <div className="mt-2 text-[11px] text-burgundy bg-burgundy-light/60 border border-burgundy/20 px-2.5 py-1 rounded-xs">
                <span className="font-medium">Why recommended:</span> {reason}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CUSTOMER REVIEWS SECTION */}
      <BookReviewsSection bookId={book.id} bookTitle={book.title} />
    </div>
  );
}
