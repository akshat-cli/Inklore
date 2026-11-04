import { spawn } from 'child_process';
import http from 'http';

function probe(path) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:3000${path}`, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({ path, statusCode: res.statusCode, length: data.length });
      });
    });
    req.on('error', (err) => {
      resolve({ path, error: err.message });
    });
    req.setTimeout(5000, () => {
      req.destroy();
      resolve({ path, error: 'TIMEOUT' });
    });
  });
}

async function main() {
  console.log('Starting Next.js production server on http://127.0.0.1:3000 ...');
  const server = spawn('cmd.exe', ['/c', 'npx', 'next', 'start', '-p', '3000'], {
    stdio: 'pipe',
  });

  server.stdout.on('data', (d) => {
    // console.log('[Server stdout]:', d.toString());
  });
  server.stderr.on('data', (d) => {
    // console.error('[Server stderr]:', d.toString());
  });

  // Wait until server is actually responding (up to 12s)
  let ready = false;
  for (let i = 0; i < 24; i++) {
    await new Promise((r) => setTimeout(r, 500));
    try {
      const ping = await probe('/');
      if (ping.statusCode) {
        ready = true;
        break;
      }
    } catch { /* wait */ }
  }

  const routes = [
    { path: '/', expected: 200 },
    { path: '/books', expected: 200 },
    { path: '/books/algo-clrs-01', expected: 200 },
    { path: '/books/ddia-kleppmann-02', expected: 200 },
    { path: '/cart', expected: 200 },
    { path: '/checkout', expected: 200 },
    { path: '/checkout/confirmation?orderId=ink-ord-sample-01', expected: 200 },
    { path: '/auth/login', expected: 200 },
    { path: '/auth/register', expected: 200 },
    { path: '/account', expected: 200 },
    // /admin redirects unauthenticated guests to /auth/login (307)
    { path: '/admin', expected: [200, 307, 308] },
  ];

  let allPassed = true;
  for (const item of routes) {
    const res = await probe(item.path);
    const isExpected = Array.isArray(item.expected)
      ? item.expected.includes(res.statusCode)
      : res.statusCode === item.expected;

    if (res.error || !isExpected) {
      console.log(`❌ ${item.path}: got ${res.statusCode || res.error}, expected ${item.expected}`);
      allPassed = false;
    } else {
      console.log(`✅ [${res.statusCode}] ${item.path} (${res.length} bytes rendered)`);
    }
  }

  // Also test POST /api/checkout
  const postReq = new Promise((resolve) => {
    const payload = JSON.stringify({
      items: [{ bookId: 'algo-clrs-01', quantity: 1 }],
      shippingAddress: {
        fullName: 'Test Auditor',
        email: 'auditor@inklore.com',
        phone: '+91 99999 88888',
        street: 'Audit Street 1',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
        country: 'India',
      },
      paymentMethod: 'demo',
    });

    const req = http.request(
      'http://127.0.0.1:3000/api/checkout',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let body = '';
        res.on('data', (c) => { body += c; });
        res.on('end', () => {
          resolve({ statusCode: res.statusCode, body: JSON.parse(body) });
        });
      }
    );
    req.on('error', (e) => resolve({ error: e.message }));
    req.write(payload);
    req.end();
  });

  const apiRes = await postReq;
  if (apiRes.statusCode === 200 && apiRes.body?.success) {
    console.log(`✅ [200] POST /api/checkout verified: Order ID ${apiRes.body.order.id}, total ₹${apiRes.body.order.total}`);
  } else {
    console.log(`❌ POST /api/checkout failed:`, apiRes);
    allPassed = false;
  }

  // Kill server
  server.kill('SIGTERM');
  spawn('taskkill', ['/F', '/T', '/PID', server.pid.toString()]);

  console.log(`\nTest Result: ${allPassed ? 'ALL ROUTES VERIFIED OK' : 'SOME ROUTES FAILED'}`);
  process.exit(allPassed ? 0 : 1);
}

main();
