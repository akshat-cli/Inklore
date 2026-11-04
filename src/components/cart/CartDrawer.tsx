'use client';

import React from 'react';
import Link from 'next/link';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { BookCover } from '@/components/books/BookCover';

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    shipping,
    grandTotal,
    totalItems,
  } = useCart();

  if (!isCartOpen) return null;

  const freeShippingThreshold = 999;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden"
      aria-labelledby="cart-drawer-title"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-charcoal/50 backdrop-blur-xs transition-opacity duration-300"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md bg-paper border-l border-subtleBorder shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-5 border-b border-subtleBorder bg-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-burgundy" />
              <h2 id="cart-drawer-title" className="font-serif text-xl text-charcoal">
                Your Reading Satchel
              </h2>
              <span className="text-xs bg-parchment-light text-charcoal font-medium px-2 py-0.5 rounded-full">
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="text-secondaryText hover:text-charcoal p-1 rounded-sm focus:outline-none focus:ring-2 focus:ring-burgundy"
              aria-label="Close cart drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Meter */}
          <div className="px-5 py-3 bg-parchment-light/60 border-b border-subtleBorder text-xs text-charcoal">
            {amountNeededForFreeShipping === 0 ? (
              <span className="font-medium text-emerald-800">
                ✓ You have qualified for complimentary literary shipping!
              </span>
            ) : (
              <span>
                Add <strong className="font-semibold">{formatPrice(amountNeededForFreeShipping)}</strong> more of books to unlock free shipping.
              </span>
            )}
            <div className="w-full bg-subtleBorder h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-burgundy h-full transition-all duration-300"
                style={{ width: `${freeShippingPercent}%` }}
              />
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-subtleBorder/70">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-parchment-light flex items-center justify-center text-secondaryText mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-lg text-charcoal mb-1">Your satchel is empty</h3>
                <p className="text-sm text-secondaryText max-w-xs mb-6">
                  Explore our curated editions, academic texts, and literary classics to begin your journey.
                </p>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="px-4 py-2 bg-charcoal text-paper text-xs uppercase tracking-wider font-medium rounded-sm hover:bg-burgundy transition-colors"
                >
                  Browse Bookstore
                </button>
              </div>
            ) : (
              items.map(({ bookId, book, quantity }) => (
                <div key={bookId} className="py-4 flex gap-4">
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
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <Link
                          href={`/books/${book.id}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-serif text-sm font-medium text-charcoal line-clamp-1 hover:text-burgundy"
                        >
                          {book.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(book.id)}
                          className="text-stone-400 hover:text-rose-700 p-1 transition-colors"
                          aria-label={`Remove ${book.title} from cart`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-secondaryText line-clamp-1">{book.author}</p>
                      <div className="text-xs font-semibold text-charcoal mt-1">
                        {formatPrice(book.price)}
                      </div>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="inline-flex items-center border border-subtleBorder bg-white rounded-sm">
                        <button
                          type="button"
                          onClick={() => updateQuantity(book.id, quantity - 1)}
                          className="p-1 hover:bg-stone-100 text-charcoal transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-medium text-charcoal min-w-[24px] text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(book.id, quantity + 1)}
                          disabled={quantity >= (book.stock || 99)}
                          className="p-1 hover:bg-stone-100 text-charcoal disabled:opacity-30 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {book.stock <= 5 && (
                        <span className="text-[10px] text-amber-700 font-medium">
                          Only {book.stock} left in stock
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout */}
          {items.length > 0 && (
            <div className="p-5 border-t border-subtleBorder bg-white space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-secondaryText">
                  <span>Subtotal</span>
                  <span className="font-medium text-charcoal">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-secondaryText">
                  <span>Standard Shipping</span>
                  <span className="font-medium text-charcoal">
                    {shipping === 0 ? <span className="text-emerald-700 font-medium">Free</span> : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-charcoal pt-2 border-t border-subtleBorder/60">
                  <span>Estimated Total</span>
                  <span className="text-burgundy">{formatPrice(grandTotal)}</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-burgundy hover:bg-burgundy-hover text-paper text-sm font-medium rounded-sm shadow-sm transition-colors text-center"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full text-center text-xs text-secondaryText hover:text-charcoal py-1 transition-colors underline underline-offset-4"
                >
                  View full cart details
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
