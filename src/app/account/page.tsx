'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Package,
  Heart,
  User,
  MapPin,
  ShoppingBag,
  Trash2,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { INITIAL_BOOKS } from '@/lib/data/books';
import { Order, Book } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';
import { BookCard } from '@/components/books/BookCard';
import { BookCover } from '@/components/books/BookCover';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

function AccountContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'orders';

  const { user, isAdmin, switchDemoPersona, supabaseConfigured, isLoading } = useAuth();
  const { wishlist, toggleWishlist, addToCart } = useCart();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    async function loadUserOrders() {
      if (supabaseConfigured && user?.id) {
        try {
          const client = createSupabaseBrowserClient();
          if (client) {
            const { data: dbOrders, error } = await client
              .from('orders')
              .select('*, order_items(*)')
              .eq('user_id', user.id)
              .order('created_at', { ascending: false });

            if (!error && dbOrders && dbOrders.length > 0) {
              const mapped: Order[] = dbOrders.map((ord: any) => ({
                id: ord.id,
                userId: ord.user_id,
                customerName: ord.customer_name,
                customerEmail: ord.customer_email,
                subtotal: ord.subtotal,
                shipping: ord.shipping,
                tax: ord.tax,
                total: ord.total,
                status: ord.status,
                paymentStatus: ord.payment_status,
                paymentMethod: ord.payment_method,
                paymentId: ord.payment_id,
                shippingAddress: ord.shipping_address,
                createdAt: ord.created_at,
                items: (ord.order_items || []).map((it: any) => ({
                  bookId: it.book_id,
                  title: it.title,
                  author: it.author,
                  price: it.price,
                  quantity: it.quantity,
                  coverImage: it.cover_image || 'https://covers.openlibrary.org/b/isbn/9781449373320-L.jpg',
                })),
              }));
              setOrders(mapped);
              return;
            }
          }
        } catch (e) {
          console.warn('Failed to fetch orders from Supabase', e);
        }
      }

      // Fallback to local storage for local demo / offline mode
      try {
        const stored = localStorage.getItem('inklore_orders_v1');
        if (stored) {
          setOrders(JSON.parse(stored));
        } else {
          // Provide a default authentic order record for academic demo/evaluation
          const demoOrder: Order = {
            id: 'ink-ord-sample-01',
            userId: user?.id || 'usr-student-01',
            customerName: user?.name || 'Aarav Sharma',
            customerEmail: user?.email || 'reader@inklore.com',
            items: [
              {
                bookId: 'ddia-kleppmann-02',
                title: 'Designing Data-Intensive Applications',
                author: 'Martin Kleppmann',
                price: 1450,
                quantity: 1,
                coverImage: 'https://covers.openlibrary.org/b/isbn/9781449373320-L.jpg',
              },
            ],
            subtotal: 1450,
            shipping: 0,
            tax: 0,
            total: 1450,
            status: 'delivered',
            paymentStatus: 'paid',
            paymentMethod: 'demo',
            shippingAddress: {
              fullName: 'Aarav Sharma',
              email: 'reader@inklore.com',
              phone: '+91 98765 43210',
              street: '42 University Crescent, Hostel 4',
              city: 'Bengaluru',
              state: 'Karnataka',
              postalCode: '560012',
              country: 'India',
            },
            createdAt: '2026-09-15T10:00:00Z',
          };
          setOrders([demoOrder]);
          localStorage.setItem('inklore_orders_v1', JSON.stringify([demoOrder]));
        }
      } catch (e) {
        console.warn('Failed to load orders', e);
      }
    }

    loadUserOrders();
  }, [user, supabaseConfigured]);

  // Wishlisted books
  const wishlistedBooks = INITIAL_BOOKS.filter((b) => wishlist.includes(b.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* User Header */}
      <div className="bg-white border border-subtleBorder rounded-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-subtle">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-parchment-light border border-parchment flex items-center justify-center font-serif text-2xl font-bold text-charcoal">
            {user?.name ? user.name.charAt(0) : 'R'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl text-charcoal">{user?.name || 'Reader'}</h1>
              <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-xs bg-parchment-light text-charcoal">
                {user?.role || 'Customer'}
              </span>
            </div>
            <p className="text-xs text-secondaryText mt-0.5">{user?.email}</p>
          </div>
        </div>

        {/* Academic Role Switcher (local demo mode only) */}
        {!supabaseConfigured ? (
          <div className="bg-paper p-3 rounded-xs border border-subtleBorder space-y-1.5 self-start sm:self-auto">
            <span className="text-[10px] uppercase tracking-wider text-secondaryText font-semibold block">
              Academic Persona Switcher
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => switchDemoPersona('customer')}
                className={`px-3 py-1 text-xs rounded-xs border transition-colors ${
                  !isAdmin
                    ? 'bg-charcoal text-paper border-charcoal font-medium'
                    : 'bg-white text-secondaryText border-subtleBorder hover:border-charcoal'
                }`}
              >
                Reader View
              </button>
              <button
                type="button"
                onClick={() => switchDemoPersona('admin')}
                className={`px-3 py-1 text-xs rounded-xs border transition-colors ${
                  isAdmin
                    ? 'bg-burgundy text-paper border-burgundy font-medium'
                    : 'bg-white text-secondaryText border-subtleBorder hover:border-burgundy'
                }`}
              >
                Admin View
              </button>
            </div>
          </div>
        ) : (
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] rounded-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Verified Session</span>
            </span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-subtleBorder space-x-8 text-xs font-semibold uppercase tracking-wider">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'orders'
              ? 'border-burgundy text-burgundy'
              : 'border-transparent text-secondaryText hover:text-charcoal'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Order History ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('wishlist')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'wishlist'
              ? 'border-burgundy text-burgundy'
              : 'border-transparent text-secondaryText hover:text-charcoal'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Reading Wishlist ({wishlist.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'profile'
              ? 'border-burgundy text-burgundy'
              : 'border-transparent text-secondaryText hover:text-charcoal'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile & Address</span>
        </button>
      </div>

      {/* TAB CONTENT: ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {orders.length === 0 ? (
            <div className="bg-white border border-subtleBorder rounded-sm p-12 text-center text-secondaryText space-y-3">
              <Package className="w-10 h-10 mx-auto text-stone-300" />
              <h3 className="font-serif text-lg text-charcoal">No Orders Placed Yet</h3>
              <p className="text-xs">Browse our catalog to acquire your first volumes.</p>
              <Link
                href="/books"
                className="inline-block mt-2 px-4 py-2 bg-charcoal text-paper text-xs uppercase tracking-wider font-semibold rounded-sm"
              >
                Browse Books
              </Link>
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white border border-subtleBorder rounded-sm overflow-hidden shadow-subtle"
              >
                {/* Order Top Bar */}
                <div className="p-4 sm:p-5 bg-paper/60 border-b border-subtleBorder flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    <div>
                      <span className="text-secondaryText">Order ID:</span>{' '}
                      <strong className="font-mono text-charcoal">{ord.id}</strong>
                    </div>
                    <div>
                      <span className="text-secondaryText">Date:</span>{' '}
                      <span className="text-charcoal">{formatDate(ord.createdAt)}</span>
                    </div>
                    <div>
                      <span className="text-secondaryText">Total:</span>{' '}
                      <strong className="text-burgundy">{formatPrice(ord.total)}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 text-[10px] uppercase font-semibold rounded-full ${
                        ord.status === 'delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.status === 'processing'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-stone-100 text-stone-800'
                      }`}
                    >
                      {ord.status}
                    </span>
                    <Link
                      href={`/checkout/confirmation?orderId=${ord.id}`}
                      className="text-xs text-burgundy hover:underline flex items-center gap-1 font-medium ml-2"
                    >
                      <span>View Receipt</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* Items */}
                <div className="p-4 sm:p-6 divide-y divide-subtleBorder/60">
                  {ord.items.map((it) => (
                    <div key={it.bookId} className="py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-16 bg-stone-100 rounded-[1px] overflow-hidden shrink-0 book-spine-shadow">
                          <BookCover
                            src={it.coverImage}
                            alt={it.title}
                            title={it.title}
                            author={it.author}
                            fill
                            sizes="48px"
                          />
                        </div>
                        <div>
                          <h4 className="font-serif text-sm font-medium text-charcoal">
                            {it.title}
                          </h4>
                          <p className="text-xs text-secondaryText">{it.author}</p>
                          <p className="text-[11px] text-stone-500 mt-0.5">
                            Quantity: {it.quantity} &bull; {formatPrice(it.price)} each
                          </p>
                        </div>
                      </div>
                      <div className="text-right text-sm font-semibold text-charcoal">
                        {formatPrice(it.price * it.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT: WISHLIST */}
      {activeTab === 'wishlist' && (
        <div className="space-y-6">
          {wishlistedBooks.length === 0 ? (
            <div className="bg-white border border-subtleBorder rounded-sm p-12 text-center text-secondaryText space-y-3">
              <Heart className="w-10 h-10 mx-auto text-stone-300" />
              <h3 className="font-serif text-lg text-charcoal">Your Reading Wishlist is Empty</h3>
              <p className="text-xs">
                Click the heart icon on any tome to preserve it for future study.
              </p>
              <Link
                href="/books"
                className="inline-block mt-2 px-4 py-2 bg-charcoal text-paper text-xs uppercase tracking-wider font-semibold rounded-sm"
              >
                Browse Catalog
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlistedBooks.map((book) => (
                <div key={book.id} className="flex flex-col justify-between">
                  <BookCard book={book} />
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(book, 1)}
                      className="flex-1 py-1.5 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Move to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(book.id)}
                      className="p-1.5 border border-subtleBorder text-stone-400 hover:text-rose-700 rounded-xs"
                      title="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: PROFILE */}
      {activeTab === 'profile' && (
        <div className="bg-white border border-subtleBorder rounded-sm p-6 sm:p-8 space-y-6 max-w-2xl">
          <h2 className="font-serif text-xl text-charcoal pb-3 border-b border-subtleBorder">
            Reader Identity & Credentials
          </h2>

          <div className="space-y-4 text-xs">
            <div>
              <span className="text-secondaryText font-medium block mb-1">Full Name</span>
              <p className="font-semibold text-charcoal text-sm">{user?.name || 'Aarav Sharma'}</p>
            </div>

            <div>
              <span className="text-secondaryText font-medium block mb-1">Email Address</span>
              <p className="font-semibold text-charcoal text-sm">{user?.email || 'reader@inklore.com'}</p>
            </div>

            <div>
              <span className="text-secondaryText font-medium block mb-1">Platform Role</span>
              <span className="inline-block px-2.5 py-0.5 bg-parchment-light text-charcoal font-semibold rounded-xs uppercase tracking-wider">
                {user?.role || 'Customer'}
              </span>
            </div>

            <div className="pt-4 border-t border-subtleBorder">
              <span className="text-secondaryText font-medium block mb-2">Default Shipping Address</span>
              <div className="bg-paper p-4 rounded-xs border border-subtleBorder text-xs text-charcoal space-y-1">
                <p className="font-semibold">{user?.addresses?.[0]?.fullName || user?.name}</p>
                <p>{user?.addresses?.[0]?.street || '42 University Crescent, Hostel 4'}</p>
                <p>
                  {user?.addresses?.[0]?.city || 'Bengaluru'}, {user?.addresses?.[0]?.state || 'Karnataka'}{' '}
                  {user?.addresses?.[0]?.postalCode || '560012'}
                </p>
                <p>{user?.addresses?.[0]?.country || 'India'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-20 text-center font-serif text-secondaryText">
          Opening reader portal...
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
