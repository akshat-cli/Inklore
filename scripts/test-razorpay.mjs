import Razorpay from 'razorpay';

const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

console.log('--- Testing Razorpay Credentials ---');
console.log('Key ID:', keyId);
console.log('Secret prefix:', keySecret ? keySecret.substring(0, 6) + '...' : 'NONE');

if (!keyId || !keySecret) {
  console.error('Missing Razorpay credentials.');
  process.exit(1);
}

const razorpay = new Razorpay({
  key_id: keyId,
  key_secret: keySecret,
});

async function testRazorpay() {
  try {
    const order = await razorpay.orders.create({
      amount: 49900, // 499 INR in paise
      currency: 'INR',
      receipt: `test-receipt-${Date.now()}`,
      notes: { test: 'inklore-live-check' },
    });
    console.log('[SUCCESS] Razorpay order created successfully!');
    console.log('Order ID:', order.id);
    console.log('Amount:', order.amount, order.currency);
    console.log('Status:', order.status);
  } catch (err) {
    console.error('[FAILED] Razorpay order creation failed:', err.message || err);
  }
}

testRazorpay();
