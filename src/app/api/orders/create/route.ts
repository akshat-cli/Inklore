import { NextResponse } from 'next/server';
import { z } from 'zod';
import Razorpay from 'razorpay';
import { INITIAL_BOOKS } from '@/lib/data/books';

const itemSchema = z.object({
  bookId: z.string().min(1),
  quantity: z.number().int().positive().max(50),
});

const requestSchema = z.object({
  items: z.array(itemSchema).min(1),
});

const razorpayKeyId =
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
  process.env.RAZORPAY_KEY_ID ||
  '';
const razorpayKeySecret =
  process.env.RAZORPAY_KEY_SECRET ||
  process.env.RAZORPAY_SECRET ||
  '';
const razorpayConfigured = Boolean(
  razorpayKeyId &&
  razorpayKeySecret &&
  !razorpayKeyId.includes('yourkeyid') &&
  !razorpayKeySecret.includes('your_razorpay')
);

/**
 * POST /api/orders/create
 *
 * Validates cart server-side (price + stock), then creates a Razorpay order
 * via the server SDK and returns the Razorpay order_id + amount to the client.
 * The client uses these to initialise the Razorpay checkout modal.
 *
 * No payment is captured here — capture happens only after signature
 * verification in /api/orders/verify.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items } = requestSchema.parse(body);

    // Server-side price + stock verification
    let serverTotal = 0;
    for (const item of items) {
      const book = INITIAL_BOOKS.find((b) => b.id === item.bookId);
      if (!book) {
        return NextResponse.json(
          { error: `Book "${item.bookId}" not found in catalog.` },
          { status: 400 }
        );
      }
      if (book.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for "${book.title}". Available: ${book.stock}.` },
          { status: 400 }
        );
      }
      serverTotal += book.price * item.quantity;
    }

    const shipping = serverTotal >= 999 ? 0 : 80;
    const grandTotal = serverTotal + shipping;
    // Razorpay expects amount in paise (1 INR = 100 paise)
    const amountPaise = Math.round(grandTotal * 100);

    if (!razorpayConfigured) {
      // Return a simulated Razorpay order for demo mode
      return NextResponse.json({
        success: true,
        demo: true,
        razorpayOrder: {
          id: `demo_rzp_order_${Date.now()}`,
          amount: amountPaise,
          currency: 'INR',
        },
        grandTotal,
      });
    }

    const razorpay = new Razorpay({
      key_id: razorpayKeyId,
      key_secret: razorpayKeySecret,
    });

    const rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `ink-${Date.now()}`,
      notes: { source: 'inklore' },
    });

    return NextResponse.json({
      success: true,
      demo: false,
      razorpayOrder: {
        id: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
      },
      grandTotal,
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request', details: err.errors }, { status: 422 });
    }
    const message = err instanceof Error ? err.message : 'Failed to create order';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
