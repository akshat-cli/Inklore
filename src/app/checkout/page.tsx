'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  ArrowLeft,
  CheckCircle,
  CreditCard,
  AlertCircle,
  Truck,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { formatPrice } from '@/lib/utils';
import { Address } from '@/types';
import { BookCover } from '@/components/books/BookCover';

// Declare Razorpay global from script tag
declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open(): void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, shipping, grandTotal, clearCart } = useCart();
  const { user } = useAuth();

  const [formData, setFormData] = useState<Address>({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  // Keep form pre-filled when user loads after hydration
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState<'demo' | 'razorpay'>('demo');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
  const razorpayConfigured = Boolean(
    razorpayKeyId &&
    !razorpayKeyId.includes('yourkeyid') &&
    razorpayKeyId.startsWith('rzp_')
  );

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl text-charcoal">Your Satchel is Empty</h1>
        <p className="text-secondaryText text-sm">
          Please select books from our library before entering checkout.
        </p>
        <Link
          href="/books"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-burgundy text-paper text-xs uppercase tracking-wider font-semibold rounded-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Catalog</span>
        </Link>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ------------------------------------------------------------------
  // Demo checkout — calls /api/checkout, which does full server validation
  // ------------------------------------------------------------------
  const handleDemoCheckout = async () => {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
        shippingAddress: formData,
        paymentMethod: 'demo',
        userId: user?.id,
      }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Demo checkout failed.');

    const confirmedOrder = data.order;
    cacheOrderLocally(confirmedOrder);
    clearCart();
    router.push(`/checkout/confirmation?orderId=${confirmedOrder.id}`);
  };

  // ------------------------------------------------------------------
  // Razorpay checkout — three-step: create order → open modal → verify sig
  // ------------------------------------------------------------------
  const handleRazorpayCheckout = async () => {
    // Step 1: Create Razorpay order on server (validates cart)
    const createRes = await fetch('/api/orders/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
      }),
    });

    const createData = await createRes.json();
    if (!createRes.ok) throw new Error(createData.error || 'Failed to initiate payment.');

    const { razorpayOrder, demo: isDemo } = createData;

    // Step 2a: Demo Razorpay simulation (Razorpay not configured)
    if (isDemo) {
      const verifyRes = await fetch('/api/orders/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpayOrderId: razorpayOrder.id,
          razorpayPaymentId: `demo_pay_${Date.now()}`,
          razorpaySignature: 'demo_signature',
          items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
          shippingAddress: formData,
          userId: user?.id,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error || 'Order verification failed.');
      cacheOrderLocally(verifyData.order);
      clearCart();
      router.push(`/checkout/confirmation?orderId=${verifyData.order.id}`);
      return;
    }

    // Step 2b: Real Razorpay modal
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      throw new Error(
        'Razorpay checkout script could not be loaded. Please check your internet connection.'
      );
    }

    await new Promise<void>((resolve, reject) => {
      // Clean phone to 10 digits for Razorpay domestic Indian processing
      const cleanPhone = formData.phone.replace(/[^0-9]/g, '').slice(-10) || '9876543210';

      const rzp = new window.Razorpay({
        key: razorpayKeyId,
        order_id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: 'INR',
        name: 'INKLORE',
        description: 'Literary Order Consignment',
        prefill: {
          name: formData.fullName || 'Aarav Sharma',
          email: formData.email || 'reader@inklore.com',
          contact: cleanPhone,
        },
        notes: {
          shipping_address: `${formData.street}, ${formData.city}, ${formData.state} ${formData.postalCode}`,
        },
        theme: { color: '#7E2939' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            // Step 3: Verify signature on the server
            const verifyRes = await fetch('/api/orders/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
                shippingAddress: formData,
                userId: user?.id,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              reject(new Error(verifyData.error || 'Payment verification failed.'));
              return;
            }

            cacheOrderLocally(verifyData.order);
            clearCart();
            router.push(`/checkout/confirmation?orderId=${verifyData.order.id}`);
            resolve();
          } catch (err) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => {
            reject(new Error('Payment was cancelled.'));
          },
        },
      });
      rzp.open();
    });
  };

  const cacheOrderLocally = (order: unknown) => {
    try {
      const stored = localStorage.getItem('inklore_orders_v1');
      const past = stored ? JSON.parse(stored) : [];
      localStorage.setItem('inklore_orders_v1', JSON.stringify([order, ...past]));
    } catch { /* ignore */ }
  };

  const handleProcessOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (paymentMethod === 'demo') {
        await handleDemoCheckout();
      } else {
        await handleRazorpayCheckout();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      // Don't treat cancellation as an error worth alarming the user
      if (message !== 'Payment was cancelled.') {
        setErrorMessage(message);
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Checkout Header */}
      <div className="pb-6 border-b border-subtleBorder flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-burgundy">
            Secure Transaction
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-charcoal mt-1">
            Order Checkout
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-secondaryText">
          <Lock className="w-4 h-4 text-emerald-700" />
          <span>256-Bit Encrypted Checkout</span>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-700" />
          <div>
            <p className="font-semibold">Checkout Notice</p>
            <p>{errorMessage}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleProcessOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 space-y-8">
          {/* Shipping */}
          <div className="bg-white border border-subtleBorder rounded-sm p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-subtleBorder">
              <h2 className="font-serif text-lg text-charcoal flex items-center gap-2">
                <Truck className="w-4 h-4 text-burgundy" />
                <span>1. Shipping Destination &amp; Recipient</span>
              </h2>
              <span className="text-xs text-secondaryText">Required</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-secondaryText font-medium mb-1">Full Recipient Name</label>
                <input type="text" name="fullName" required value={formData.fullName} onChange={handleChange}
                  className="w-full bg-paper/50 border border-subtleBorder rounded-sm p-2.5 text-charcoal focus:bg-white focus:border-burgundy focus:outline-none" />
              </div>
              <div>
                <label className="block text-secondaryText font-medium mb-1">Email Address</label>
                <input type="email" name="email" required value={formData.email} onChange={handleChange}
                  className="w-full bg-paper/50 border border-subtleBorder rounded-sm p-2.5 text-charcoal focus:bg-white focus:border-burgundy focus:outline-none" />
              </div>
              <div>
                <label className="block text-secondaryText font-medium mb-1">Phone Number</label>
                <input type="tel" name="phone" required value={formData.phone} onChange={handleChange}
                  className="w-full bg-paper/50 border border-subtleBorder rounded-sm p-2.5 text-charcoal focus:bg-white focus:border-burgundy focus:outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-secondaryText font-medium mb-1">Street Address</label>
                <input type="text" name="street" required value={formData.street} onChange={handleChange}
                  className="w-full bg-paper/50 border border-subtleBorder rounded-sm p-2.5 text-charcoal focus:bg-white focus:border-burgundy focus:outline-none" />
              </div>
              <div>
                <label className="block text-secondaryText font-medium mb-1">City</label>
                <input type="text" name="city" required value={formData.city} onChange={handleChange}
                  className="w-full bg-paper/50 border border-subtleBorder rounded-sm p-2.5 text-charcoal focus:bg-white focus:border-burgundy focus:outline-none" />
              </div>
              <div>
                <label className="block text-secondaryText font-medium mb-1">State / Province</label>
                <input type="text" name="state" required value={formData.state} onChange={handleChange}
                  className="w-full bg-paper/50 border border-subtleBorder rounded-sm p-2.5 text-charcoal focus:bg-white focus:border-burgundy focus:outline-none" />
              </div>
              <div>
                <label className="block text-secondaryText font-medium mb-1">Postal / PIN Code</label>
                <input type="text" name="postalCode" required value={formData.postalCode} onChange={handleChange}
                  className="w-full bg-paper/50 border border-subtleBorder rounded-sm p-2.5 text-charcoal focus:bg-white focus:border-burgundy focus:outline-none" />
              </div>
              <div>
                <label className="block text-secondaryText font-medium mb-1">Country</label>
                <input type="text" name="country" required value={formData.country} onChange={handleChange}
                  className="w-full bg-paper/50 border border-subtleBorder rounded-sm p-2.5 text-charcoal focus:bg-white focus:border-burgundy focus:outline-none" />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white border border-subtleBorder rounded-sm p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-subtleBorder">
              <h2 className="font-serif text-lg text-charcoal flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-burgundy" />
                <span>2. Payment Processing</span>
              </h2>
              <span className="text-xs text-secondaryText">Server Verified</span>
            </div>

            <div className="space-y-3">
              {/* Option A: Demo Checkout */}
              <label
                className={`flex items-start gap-3 p-4 border rounded-sm cursor-pointer transition-colors ${
                  paymentMethod === 'demo'
                    ? 'border-burgundy bg-burgundy/5'
                    : 'border-subtleBorder bg-paper/40 hover:bg-paper'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="demo"
                  checked={paymentMethod === 'demo'}
                  onChange={() => setPaymentMethod('demo')}
                  className="mt-1 accent-burgundy"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-charcoal">
                      Verified Literary Demo Checkout
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-medium">
                      Recommended for Evaluation
                    </span>
                  </div>
                  <p className="text-[11px] text-secondaryText leading-relaxed">
                    Processes through server-side stock and pricing verification without requiring
                    third-party payment gateway credentials. Produces a full order confirmation.
                  </p>
                </div>
              </label>

              {/* Option B: Razorpay */}
              <label
                className={`flex items-start gap-3 p-4 border rounded-sm cursor-pointer transition-colors ${
                  paymentMethod === 'razorpay'
                    ? 'border-burgundy bg-burgundy/5'
                    : 'border-subtleBorder bg-paper/40 hover:bg-paper'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="razorpay"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="mt-1 accent-burgundy"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-charcoal">
                      Razorpay Test Mode
                    </span>
                    {razorpayConfigured ? (
                      <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-medium">
                        Live Gateway Connected
                      </span>
                    ) : (
                      <span className="text-[10px] bg-stone-100 text-stone-700 px-1.5 py-0.5 rounded font-medium">
                        Simulated (No Credentials)
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-secondaryText leading-relaxed">
                    {razorpayConfigured
                      ? 'Opens the official Razorpay test checkout modal. Supports Domestic Indian Cards and Net Banking.'
                      : 'Razorpay credentials not found in environment. Will run in simulated mode with server-side signature verification bypassed.'}
                  </p>

                  {razorpayConfigured && (
                    <div className="mt-2.5 p-3 bg-stone-100/80 border border-subtleBorder/70 rounded-xs text-[11px] space-y-2 text-charcoal">
                      <div className="font-semibold text-burgundy flex items-center gap-1.5">
                        <span>Razorpay Test Credentials Guide</span>
                      </div>
                      <p className="text-secondaryText text-[10px] leading-relaxed">
                        Use Razorpay domestic Indian test cards or Net Banking. (Visa domestic &amp; UPI are disabled on standard test accounts).
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                        <div className="bg-white p-2 rounded-xs border border-subtleBorder">
                          <p className="font-medium text-charcoal">Mastercard (Domestic Credit):</p>
                          <code className="block text-burgundy font-mono text-[11px] font-semibold select-all">
                            5555 5100 0008 1006
                          </code>
                          <span className="text-stone-400">Exp: 12/30 &bull; CVV: 123 &bull; OTP: any 4–10 digits</span>
                        </div>
                        <div className="bg-white p-2 rounded-xs border border-subtleBorder">
                          <p className="font-medium text-charcoal">RuPay Debit Card:</p>
                          <code className="block text-burgundy font-mono text-[11px] font-semibold select-all">
                            6527 6589 0000 1005
                          </code>
                          <span className="text-stone-400">Exp: 12/30 &bull; CVV: 123 &bull; OTP: any 4–10 digits</span>
                        </div>
                        <div className="bg-emerald-50 p-2 rounded-xs border border-emerald-200 sm:col-span-2">
                          <p className="font-medium text-emerald-800">Net Banking (Test Mode):</p>
                          <span className="text-emerald-700 text-[10px]">Select any bank &rarr; click <strong>Success</strong> to simulate instant paid verification.</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Order Summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-subtleBorder rounded-sm p-6 space-y-6 shadow-subtle">
            <h2 className="font-serif text-xl text-charcoal pb-3 border-b border-subtleBorder">
              Items to Dispatch ({items.length})
            </h2>

            <div className="max-h-64 overflow-y-auto divide-y divide-subtleBorder/60 pr-1">
              {items.map(({ bookId, book, quantity }) => (
                <div key={bookId} className="py-3 flex gap-3 items-center">
                  <div className="relative w-12 h-16 shrink-0 bg-stone-100 rounded-[1px] overflow-hidden book-spine-shadow">
                    <BookCover src={book.coverImage} alt={book.title} title={book.title} author={book.author} fill sizes="48px" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-xs font-medium text-charcoal truncate">{book.title}</p>
                    <p className="text-[11px] text-secondaryText truncate">
                      Qty: {quantity} &bull; {formatPrice(book.price)} each
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-charcoal">
                    {formatPrice(book.price * quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-xs pt-4 border-t border-subtleBorder">
              <div className="flex justify-between text-secondaryText">
                <span>Catalog Subtotal</span>
                <span className="font-medium text-charcoal">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-secondaryText">
                <span>Courier Dispatch</span>
                <span className="font-medium text-charcoal">
                  {shipping === 0 ? <span className="text-emerald-700 font-medium">Free</span> : formatPrice(shipping)}
                </span>
              </div>
              <div className="pt-3 border-t border-subtleBorder flex justify-between text-base font-serif font-bold text-charcoal">
                <span>Final Payable</span>
                <span className="text-burgundy">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 bg-burgundy hover:bg-burgundy-hover text-paper text-xs uppercase tracking-wider font-semibold rounded-sm shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Processing…</span>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>
                      {paymentMethod === 'razorpay'
                        ? `Pay ${formatPrice(grandTotal)} via Razorpay`
                        : `Confirm Order (${formatPrice(grandTotal)})`}
                    </span>
                  </>
                )}
              </button>
            </div>

            <div className="text-[11px] text-stone-500 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-charcoal">
                <ShieldCheck className="w-3.5 h-3.5 text-burgundy" />
                <span>Zero dark patterns &bull; Transparent dispatch</span>
              </div>
              <p>An official receipt will be issued immediately upon confirmation.</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
