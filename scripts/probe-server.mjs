import http from 'http';

function probe(path) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:3000${path}`, (res) => {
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

async function run() {
  const routes = [
    '/',
    '/books',
    '/books/algo-clrs-01',
    '/books/ddia-kleppmann-02',
    '/cart',
    '/checkout',
    '/checkout/confirmation?orderId=ink-ord-sample-01',
    '/account',
    '/admin',
  ];

  console.log('Probing routes...');
  for (const r of routes) {
    const res = await probe(r);
    if (res.error) {
      console.log(`❌ ${r}: ${res.error}`);
    } else {
      console.log(`✅ ${res.statusCode} ${r} (${res.length} bytes)`);
    }
  }
}

run();
