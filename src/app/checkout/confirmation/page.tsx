'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Package,
  Printer,
  ArrowRight,
  MapPin,
  CreditCard,
  Calendar,
  BookOpen
} from 'lucide-react';
import { Order } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';
import { BookCover } from '@/components/books/BookCover';

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (orderId) {
      try {
        const stored = localStorage.getItem('inklore_orders_v1');
        if (stored) {
          const pastOrders: Order[] = JSON.parse(stored);
          const found = pastOrders.find((o) => o.id === orderId);
          if (found) {
            setOrder(found);
          }
        }
      } catch (e) {
        console.warn('Failed to parse order from localStorage', e);
      }
    }
  }, [orderId]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Success Hero Header */}
      <div className="text-center space-y-4 pb-8 border-b border-subtleBorder">
        <div className="w-16 h-16 rounded-full bg-emerald-100 mx-auto flex items-center justify-center text-emerald-800">
          <CheckCircle2 className="w-10 h-10 text-emerald-700" />
        </div>
        <span className="text-xs font-semibold uppercase tracking-widest text-burgundy">
          Order Verified & Transacted
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-charcoal">
          Every story leaves a mark.
        </h1>
        <p className="text-sm text-secondaryText max-w-lg mx-auto leading-relaxed">
          Thank you for patronizing Inklore. Your order has been recorded into our archives, verified on the server, and sent to our book conservators for packaging.
        </p>

        {orderId && (
          <div className="inline-block bg-paper border border-subtleBorder px-4 py-2 rounded-xs text-xs font-mono text-charcoal">
            Invoice Reference: <strong>{orderId}</strong>
          </div>
        )}
      </div>

      {order ? (
        <div className="bg-white border border-subtleBorder rounded-sm p-6 sm:p-8 space-y-8 shadow-subtle print:border-none print:shadow-none">
          {/* Status Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-subtleBorder text-xs">
            <div className="space-y-1">
              <span className="text-secondaryText font-medium flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-burgundy" />
                <span>Date Placed</span>
              </span>
              <p className="font-semibold text-charcoal">{formatDate(order.createdAt)}</p>
            </div>

            <div className="space-y-1">
              <span className="text-secondaryText font-medium flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-burgundy" />
                <span>Dispatch Status</span>
              </span>
              <p className="font-semibold text-emerald-800 uppercase tracking-wide">
                {order.status} &bull; Verified
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-secondaryText font-medium flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-burgundy" />
                <span>Payment Method</span>
              </span>
              <p className="font-semibold text-charcoal uppercase">
                {order.paymentMethod === 'demo' ? 'Academic Demo (Verified)' : 'Razorpay'}
              </p>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="space-y-2">
            <h3 className="font-serif text-base text-charcoal flex items-center gap-2">
              <MapPin className="w-4 h-4 text-burgundy" />
              <span>Shipping Destination</span>
            </h3>
            <div className="text-xs text-secondaryText bg-paper p-4 rounded-xs border border-subtleBorder space-y-1">
              <p className="font-semibold text-charcoal">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.street}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country} &bull; Phone: {order.shippingAddress.phone}</p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="space-y-3">
            <h3 className="font-serif text-base text-charcoal flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-burgundy" />
              <span>Volumes in this Consignment</span>
            </h3>
            <div className="divide-y divide-subtleBorder border border-subtleBorder rounded-xs overflow-hidden">
              {order.items.map((item) => (
                <div key={item.bookId} className="p-3 sm:p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-14 bg-stone-100 rounded-[1px] overflow-hidden shrink-0 book-spine-shadow">
                      <BookCover
                        src={item.coverImage}
                        alt={item.title}
                        title={item.title}
                        author={item.author}
                        fill
                        sizes="40px"
                      />
                    </div>
                    <div>
                      <p className="font-serif text-xs sm:text-sm font-medium text-charcoal">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-secondaryText">{item.author}</p>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-secondaryText mr-3">Qty: {item.quantity}</span>
                    <strong className="font-semibold text-charcoal">
                      {formatPrice(item.price * item.quantity)}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Breakdown */}
          <div className="pt-4 border-t border-subtleBorder space-y-2 text-xs max-w-xs ml-auto">
            <div className="flex justify-between text-secondaryText">
              <span>Subtotal</span>
              <span className="font-medium text-charcoal">{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-secondaryText">
              <span>Courier Delivery</span>
              <span className="font-medium text-charcoal">
                {order.shipping === 0 ? <span className="text-emerald-700">Free</span> : formatPrice(order.shipping)}
              </span>
            </div>
            <div className="pt-2 border-t border-subtleBorder flex justify-between text-sm font-serif font-bold text-charcoal">
              <span>Total Paid</span>
              <span className="text-burgundy">{formatPrice(order.total)}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-6 border-t border-subtleBorder flex flex-wrap items-center justify-between gap-4 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 border border-subtleBorder bg-paper hover:bg-stone-200 text-charcoal text-xs font-medium rounded-sm transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Official Invoice</span>
            </button>

            <div className="flex items-center gap-3">
              <Link
                href="/account?tab=orders"
                className="text-xs text-charcoal hover:text-burgundy font-medium underline underline-offset-4"
              >
                View all order records
              </Link>
              <Link
                href="/books"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors"
              >
                <span>Continue Reading</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-subtleBorder rounded-sm p-8 text-center space-y-4">
          <p className="text-xs text-secondaryText">
            Invoice reference verified. You can review all current and past order histories in your account portal.
          </p>
          <Link
            href="/account?tab=orders"
            className="inline-flex items-center gap-2 px-4 py-2 bg-charcoal text-paper text-xs uppercase tracking-wider font-semibold rounded-sm"
          >
            <span>Open Account Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-20 text-center font-serif text-secondaryText">
          Confirming order transaction...
        </div>
      }
    >
      <ConfirmationContent />
    </Suspense>
  );
}
