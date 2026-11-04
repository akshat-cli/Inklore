import { describe, it, expect } from 'vitest';
import { Order, OrderStatus, PaymentStatus } from '@/types';

describe('Order & Payment Status Separation and Invariant Rules', () => {
  const initialOrder: Order = {
    id: 'ink-ord-101',
    userId: 'usr-456',
    customerName: 'Aarav Sharma',
    customerEmail: 'aarav@example.com',
    items: [],
    subtotal: 1000,
    shipping: 0,
    tax: 0,
    total: 1000,
    status: 'processing',
    paymentStatus: 'paid',
    paymentMethod: 'razorpay',
    paymentId: 'pay_ABC123',
    shippingAddress: {
      fullName: 'Aarav Sharma',
      email: 'aarav@example.com',
      phone: '9876543210',
      street: '42 Main St',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      country: 'India',
    },
    createdAt: new Date().toISOString(),
  };

  function updateFulfillmentStatus(
    order: Order,
    newStatus: OrderStatus
  ): Order {
    // Fulfilment status mutation must NOT alter paymentStatus
    return {
      ...order,
      status: newStatus,
    };
  }

  it('updates dispatch status to shipped while keeping payment status as paid', () => {
    const updated = updateFulfillmentStatus(initialOrder, 'shipped');
    expect(updated.status).toBe('shipped');
    expect(updated.paymentStatus).toBe('paid');
  });

  it('updates dispatch status to delivered while keeping payment status as paid', () => {
    const updated = updateFulfillmentStatus(initialOrder, 'delivered');
    expect(updated.status).toBe('delivered');
    expect(updated.paymentStatus).toBe('paid');
  });

  it('cancelling an order does not automatically forge payment status without dedicated gateway refund flow', () => {
    const updated = updateFulfillmentStatus(initialOrder, 'cancelled');
    expect(updated.status).toBe('cancelled');
    // Payment record must accurately reflect that money was received
    expect(updated.paymentStatus).toBe('paid');
    expect(updated.paymentId).toBe('pay_ABC123');
  });

  it('validates allowed fulfillment statuses according to OrderStatus schema', () => {
    const validStatuses: OrderStatus[] = [
      'pending',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ];
    validStatuses.forEach((status) => {
      const updated = updateFulfillmentStatus(initialOrder, status);
      expect(updated.status).toBe(status);
    });
  });
});
