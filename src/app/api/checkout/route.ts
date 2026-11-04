import { NextResponse } from 'next/server';
import { z } from 'zod';
import { INITIAL_BOOKS } from '@/lib/data/books';
import { Order, OrderItem } from '@/types';
import { createAdminSupabaseClient } from '@/lib/supabase/server';

// Zod schema for checkout input validation
const checkoutItemSchema = z.object({
  bookId: z.string().min(1),
  quantity: z.number().int().positive().max(50),
});

const addressSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(8, 'Please enter a valid phone number'),
  street: z.string().min(4, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(4, 'Postal code is required'),
  country: z.string().min(2, 'Country is required'),
});

const checkoutRequestSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, 'Cart cannot be empty'),
  shippingAddress: addressSchema,
  paymentMethod: z.enum(['demo', 'razorpay']).default('demo'),
  userId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = checkoutRequestSchema.parse(body);

    const verifiedOrderItems: OrderItem[] = [];
    let serverSubtotal = 0;

    // Server-Side Verification: Price and Stock
    for (const item of validatedData.items) {
      const book = INITIAL_BOOKS.find((b) => b.id === item.bookId);

      if (!book) {
        return NextResponse.json(
          { error: `Book with ID "${item.bookId}" is no longer in our catalog.` },
          { status: 400 }
        );
      }

      if (book.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for "${book.title}". Available: ${book.stock}, Requested: ${item.quantity}.`,
          },
          { status: 400 }
        );
      }

      const itemTotal = book.price * item.quantity;
      serverSubtotal += itemTotal;

      verifiedOrderItems.push({
        bookId: book.id,
        title: book.title,
        author: book.author,
        price: book.price, // strict server price, ignoring any client price tampering
        quantity: item.quantity,
        coverImage: book.coverImage,
      });
    }

    // Server-Side Shipping & Tax calculation
    const shipping = serverSubtotal >= 999 ? 0 : 80;
    const tax = 0;
    const grandTotal = serverSubtotal + shipping + tax;

    const orderId = `ink-ord-${Date.now()}`;

    const newOrder: Order = {
      id: orderId,
      userId: validatedData.userId || 'guest',
      customerName: validatedData.shippingAddress.fullName,
      customerEmail: validatedData.shippingAddress.email,
      items: verifiedOrderItems,
      subtotal: serverSubtotal,
      shipping,
      tax,
      total: grandTotal,
      status: 'processing',
      paymentStatus: 'paid',
      paymentMethod: validatedData.paymentMethod,
      paymentId:
        validatedData.paymentMethod === 'demo'
          ? `demo_tx_${Date.now().toString(36)}`
          : undefined,
      shippingAddress: validatedData.shippingAddress,
      createdAt: new Date().toISOString(),
    };

    // Persist to Supabase if configured
    const adminClient = createAdminSupabaseClient();
    if (adminClient) {
      try {
        await adminClient.from('orders').insert({
          id: orderId,
          user_id: validatedData.userId || null,
          customer_name: newOrder.customerName,
          customer_email: newOrder.customerEmail,
          subtotal: serverSubtotal,
          shipping,
          tax,
          total: grandTotal,
          status: 'processing',
          payment_status: 'paid',
          payment_method: 'demo',
          payment_id: newOrder.paymentId,
          shipping_address: validatedData.shippingAddress,
          created_at: newOrder.createdAt,
        });
        for (const item of verifiedOrderItems) {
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
        // Log but do not fail — demo checkout still works without Supabase
        console.error('[inklore] Supabase demo order persistence failed:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Order verified and processed successfully',
      order: newOrder,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid checkout data', details: error.errors },
        { status: 422 }
      );
    }

    return NextResponse.json(
      { error: error?.message || 'Server-side checkout processing failed' },
      { status: 500 }
    );
  }
}
