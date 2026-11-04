import { describe, it, expect } from 'vitest';
import crypto from 'crypto';

describe('Razorpay Signature Verification Engine', () => {
  const secretKey = 'test_secret_key_12345';
  const orderId = 'order_DAvDGHHk23';
  const paymentId = 'pay_2938479234';

  function generateSignature(orderId: string, paymentId: string, secret: string) {
    return crypto
      .createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
  }

  function verifySignature(
    orderId: string,
    paymentId: string,
    signature: string,
    secret: string
  ): boolean {
    const expected = generateSignature(orderId, paymentId, secret);
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  }

  it('correctly validates a genuine Razorpay signature', () => {
    const validSignature = generateSignature(orderId, paymentId, secretKey);
    const isValid = verifySignature(orderId, paymentId, validSignature, secretKey);
    expect(isValid).toBe(true);
  });

  it('rejects an illegitimate or tampered signature', () => {
    const validSignature = generateSignature(orderId, paymentId, secretKey);
    const tampered = validSignature.slice(0, -2) + 'aa';
    const isValid = verifySignature(orderId, paymentId, tampered, secretKey);
    expect(isValid).toBe(false);
  });

  it('rejects a signature generated with the wrong secret key', () => {
    const signatureWithWrongKey = generateSignature(orderId, paymentId, 'wrong_key');
    const isValid = verifySignature(orderId, paymentId, signatureWithWrongKey, secretKey);
    expect(isValid).toBe(false);
  });

  it('rejects a signature when paymentId or orderId does not match the payload', () => {
    const signature = generateSignature(orderId, paymentId, secretKey);
    const isValid = verifySignature('different_order_id', paymentId, signature, secretKey);
    expect(isValid).toBe(false);
  });
});
