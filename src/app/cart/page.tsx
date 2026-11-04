'use client';

import React from 'react';
import Link from 'next/link';
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  ShieldCheck,
  Truck
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { BookCover } from '@/components/books/BookCover';

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    shipping,
    grandTotal,
    totalItems,
  } = useCart();

  const freeShippingThreshold = 999;
  const amountNeeded = Math.max(0, freeShippingThreshold - subtotal);

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-parchment-light mx-auto flex items-center justify-center text-secondaryText">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">
          Your Reading Satchel is Empty
        </h1>
        <p className="text-sm text-secondaryText max-w-md mx-auto font-light leading-relaxed">
          You haven’t added any volumes to your satchel yet. Explore our curated collections across academic, fiction, philosophy, and poetry.
        </p>
        <div className="pt-2">
          <Link
            href="/books"
            className="inline-flex items-center gap-2 px-6 py-3 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Explore Bookstore Catalog</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-subtleBorder flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-burgundy">
            Order Review
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal mt-1">
            Shopping Satchel ({totalItems} {totalItems === 1 ? 'volume' : 'volumes'})
          </h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs text-rose-700 hover:underline flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Empty Entire Satchel</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* ITEMS LIST TABLE */}
        <div className="lg:col-span-8 bg-white border border-subtleBorder rounded-sm overflow-hidden">
          <div className="hidden sm:grid grid-cols-12 gap-4 p-4 bg-paper/50 border-b border-subtleBorder text-[11px] font-semibold uppercase tracking-wider text-secondaryText">
            <div className="col-span-6">Book Description</div>
            <div className="col-span-2 text-center">Unit Price</div>
            <div className="col-span-2 text-center">Quantity</div>
            <div className="col-span-2 text-right">Subtotal</div>
          </div>

          <div className="divide-y divide-subtleBorder/70">
            {items.map(({ bookId, book, quantity }) => (
              <div key={bookId} className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                {/* Book Info */}
                <div className="sm:col-span-6 flex gap-4">
                  <div className="relative w-16 h-24 shrink-0 bg-stone-100 rounded-[2px] overflow-hidden book-spine-shadow">
                    <BookCover
                      src={book.coverImage}
                      alt={book.title}
                      title={book.title}
                      author={book.author}
                      fill
                      sizes="64px"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-secondaryText">
                      {book.genre} • {book.format}
                    </span>
                    <h3 className="font-serif text-base text-charcoal font-medium hover:text-burgundy">
                      <Link href={`/books/${book.id}`}>{book.title}</Link>
                    </h3>
                    <p className="text-xs text-secondaryText">{book.author}</p>
                    <button
                      type="button"
                      onClick={() => removeFromCart(bookId)}
                      className="text-[11px] text-rose-700 hover:underline flex items-center gap-1 pt-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                {/* Price */}
                <div className="sm:col-span-2 sm:text-center text-xs font-medium text-charcoal">
                  <span className="sm:hidden text-secondaryText mr-2">Unit Price:</span>
                  {formatPrice(book.price)}
                </div>

                {/* Quantity Controls */}
                <div className="sm:col-span-2 flex sm:justify-center items-center">
                  <div className="inline-flex items-center border border-subtleBorder rounded-sm bg-paper">
                    <button
                      type="button"
                      onClick={() => updateQuantity(bookId, quantity - 1)}
                      className="p-1.5 text-charcoal hover:bg-stone-200 transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2.5 text-xs font-semibold text-charcoal min-w-[28px] text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(bookId, quantity + 1)}
                      disabled={quantity >= book.stock}
                      className="p-1.5 text-charcoal hover:bg-stone-200 disabled:opacity-30 transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Line Total */}
                <div className="sm:col-span-2 sm:text-right text-sm font-semibold text-charcoal">
                  <span className="sm:hidden text-secondaryText mr-2">Line Total:</span>
                  {formatPrice(book.price * quantity)}
                </div>
              </div>
            ))}
          </div>

          {/* Continue Shopping Footer */}
          <div className="p-4 bg-paper/40 border-t border-subtleBorder flex items-center justify-between">
            <Link
              href="/books"
              className="text-xs font-medium text-burgundy hover:underline inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue exploring catalog</span>
            </Link>
          </div>
        </div>

        {/* FINANCIAL SUMMARY CARD */}
        <div className="lg:col-span-4 bg-white border border-subtleBorder rounded-sm p-6 space-y-6 shadow-subtle">
          <h2 className="font-serif text-xl text-charcoal pb-3 border-b border-subtleBorder">
            Satchel Summary
          </h2>

          {/* Free shipping meter */}
          <div className="p-3 bg-parchment-light/60 rounded-xs text-xs text-charcoal space-y-1.5">
            {amountNeeded === 0 ? (
              <span className="font-medium text-emerald-800">
                ✓ Complimentary literary shipping activated!
              </span>
            ) : (
              <span>
                Add <strong className="font-semibold">{formatPrice(amountNeeded)}</strong> more to unlock free shipping.
              </span>
            )}
            <div className="w-full bg-subtleBorder h-1 rounded-full overflow-hidden">
              <div
                className="bg-burgundy h-full"
                style={{ width: `${Math.min(100, Math.round((subtotal / 999) * 100))}%` }}
              />
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-secondaryText">
              <span>Books Subtotal</span>
              <span className="font-medium text-charcoal">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-secondaryText">
              <span>Standard Literary Courier</span>
              <span className="font-medium text-charcoal">
                {shipping === 0 ? <span className="text-emerald-700 font-medium">Free</span> : formatPrice(shipping)}
              </span>
            </div>
            <div className="flex justify-between text-secondaryText">
              <span>Estimated Taxes & Packaging</span>
              <span className="font-medium text-charcoal">₹0</span>
            </div>
            <div className="pt-3 border-t border-subtleBorder flex justify-between text-lg font-serif font-bold text-charcoal">
              <span>Total Amount</span>
              <span className="text-burgundy">{formatPrice(grandTotal)}</span>
            </div>
          </div>

          {/* Checkout CTA */}
          <div className="space-y-3 pt-2">
            <Link
              href="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-burgundy hover:bg-burgundy-hover text-paper text-sm uppercase tracking-wider font-semibold rounded-sm shadow-sm transition-colors text-center"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <div className="flex items-center justify-center gap-2 text-[11px] text-stone-500">
              <ShieldCheck className="w-3.5 h-3.5 text-burgundy" />
              <span>Server-verified prices & stock guarantee</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
