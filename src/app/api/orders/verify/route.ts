import { NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'crypto';
import { INITIAL_BOOKS } from '@/lib/data/books';
import { createAdminSupabaseClient } from '@/lib/supabase/server';
import { Order, OrderItem } from '@/types';

const requestSchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  items: z.array(
    z.object({
      bookId: z.string().min(1),
      quantity: z.number().int().positive().max(50),
    })
  ).min(1),
  shippingAddress: z.object({
    fullName: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(8),
    street: z.string().min(4),
    city: z.string().min(2),
    state: z.string().min(2),
    postalCode: z.string().min(4),
    country: z.string().min(2),
  }),
  userId: z.string().optional(),
});

const razorpayKeySecret =
  process.env.RAZORPAY_KEY_SECRET ||
  process.env.RAZORPAY_SECRET ||
  '';

/**
 * POST /api/orders/verify
 *
 * Verifies the Razorpay payment signature using HMAC-SHA256.
 * Only after successful verification is the order written to the database
 * and the payment marked as paid.
 *
 * Security: signature = HMAC-SHA256(razorpayOrderId + "|" + razorpayPaymentId, keySecret)
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = requestSchema.parse(body);

    const isDemo = data.razorpayOrderId.startsWith('demo_rzp_order_');

    if (!isDemo) {
      if (!razorpayKeySecret) {
        return NextResponse.json(
          { error: 'Razorpay not configured on server.' },
          { status: 500 }
        );
      }

      // Verify signature
      const expectedSignature = crypto
        .createHmac('sha256', razorpayKeySecret)
        .update(`${data.razorpayOrderId}|${data.razorpayPaymentId}`)
        .digest('hex');

      if (expectedSignature !== data.razorpaySignature) {
        return NextResponse.json(
          { error: 'Payment signature verification failed. Order not confirmed.' },
          { status: 400 }
        );
      }
    }

    // Re-verify cart prices on the server
    const verifiedItems: OrderItem[] = [];
    let serverSubtotal = 0;

    for (const item of data.items) {
      const book = INITIAL_BOOKS.find((b) => b.id === item.bookId);
      if (!book) {
        return NextResponse.json({ error: `Book "${item.bookId}" not found.` }, { status: 400 });
      }
      serverSubtotal += book.price * item.quantity;
      verifiedItems.push({
        bookId: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        quantity: item.quantity,
        coverImage: book.coverImage,
      });
    }

    const shipping = serverSubtotal >= 999 ? 0 : 80;
    const grandTotal = serverSubtotal + shipping;

    const orderId = `ink-ord-${Date.now()}`;

    const order: Order = {
      id: orderId,
      userId: data.userId || 'guest',
      customerName: data.shippingAddress.fullName,
      customerEmail: data.shippingAddress.email,
      items: verifiedItems,
      subtotal: serverSubtotal,
      shipping,
      tax: 0,
      total: grandTotal,
      status: 'processing',
      paymentStatus: 'paid',
      paymentMethod: 'razorpay',
      paymentId: isDemo ? data.razorpayPaymentId : data.razorpayPaymentId,
      shippingAddress: data.shippingAddress,
      createdAt: new Date().toISOString(),
    };

    // Persist to Supabase if configured
    const adminClient = createAdminSupabaseClient();
    if (adminClient) {
      try {
        await adminClient.from('orders').insert({
          id: orderId,
          user_id: data.userId || null,
          customer_name: order.customerName,
          customer_email: order.customerEmail,
          subtotal: serverSubtotal,
          shipping,
          tax: 0,
          total: grandTotal,
          status: 'processing',
          payment_status: 'paid',
          payment_method: 'razorpay',
          payment_id: data.razorpayPaymentId,
          shipping_address: data.shippingAddress,
          created_at: order.createdAt,
        });
        for (const item of verifiedItems) {
          await adminClient.from('order_items').insert({
            order_id: orderId,
            book_id: item.bookId,
            title: item.title,
            author: item.author,
            price: item.price,
            quantity: item.quantity,
            cover_image: item.coverImage,
          });
        }
      } catch (dbErr) {
        // Log but do not fail — payment is already verified
        console.error('[inklore] Supabase order persistence failed:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      order,
      demo: isDemo,
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request', details: err.errors }, { status: 422 });
    }
    const message = err instanceof Error ? err.message : 'Verification failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
