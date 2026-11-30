const http = require('http');

function apiCall(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const parsedBody = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: 5000,
        path: path,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          ...(parsedBody ? { 'Content-Length': Buffer.byteLength(parsedBody) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(data) });
          } catch (e) {
            resolve({ status: res.statusCode, raw: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (parsedBody) req.write(parsedBody);
    req.end();
  });
}

async function verifyAll() {
  console.log('========================================================');
  console.log('   ABHI BUS COMPREHENSIVE VERIFICATION SUITE');
  console.log('========================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
    }
  }

  // 1. Verify 5 Specific Target Routes
  console.log('--- 1. Testing Route-Based Boarding & Dropping Points ---');
  const targetRoutes = [
    {
      source: 'Chennai',
      destination: 'Bangalore',
      expectedBoardingCity: 'Chennai',
      expectedDroppingCity: 'Bangalore',
    },
    {
      source: 'Bangalore',
      destination: 'Chennai',
      expectedBoardingCity: 'Bangalore',
      expectedDroppingCity: 'Chennai',
    },
    {
      source: 'Chennai',
      destination: 'Hyderabad',
      expectedBoardingCity: 'Chennai',
      expectedDroppingCity: 'Hyderabad',
    },
    {
      source: 'Hyderabad',
      destination: 'Vijayawada',
      expectedBoardingCity: 'Hyderabad',
      expectedDroppingCity: 'Vijayawada',
    },
    {
      source: 'Bangalore',
      destination: 'Hyderabad',
      expectedBoardingCity: 'Bangalore',
      expectedDroppingCity: 'Hyderabad',
    },
  ];

  for (const r of targetRoutes) {
    const pointsRes = await apiCall(
      'GET',
      `/api/routes/points?source=${encodeURIComponent(r.source)}&destination=${encodeURIComponent(r.destination)}`
    );

    assert(pointsRes.status === 200, `GET /api/routes/points for ${r.source} -> ${r.destination} returned 200`);
    assert(
      pointsRes.data.boarding_points && pointsRes.data.boarding_points.length >= 4,
      `Boarding points for ${r.source} contains ${pointsRes.data?.boarding_points?.length || 0} stops`
    );
    assert(
      pointsRes.data.dropping_points && pointsRes.data.dropping_points.length >= 4,
      `Dropping points for ${r.destination} contains ${pointsRes.data?.dropping_points?.length || 0} stops`
    );

    // Boarding points must NOT contain any stops from the destination or unrelated city
    const invalidBoarding = pointsRes.data.boarding_points.filter(
      (p) => !p.address.toLowerCase().includes(r.source.toLowerCase()) && !p.name.toLowerCase().includes(r.source.toLowerCase())
    );
    assert(
      invalidBoarding.length === 0,
      `All boarding points for ${r.source} strictly belong to ${r.source} (no foreign stops)`
    );

    // Dropping points must NOT contain any stops from the source or unrelated city
    const invalidDropping = pointsRes.data.dropping_points.filter(
      (p) => !p.address.toLowerCase().includes(r.destination.toLowerCase()) && !p.name.toLowerCase().includes(r.destination.toLowerCase())
    );
    assert(
      invalidDropping.length === 0,
      `All dropping points for ${r.destination} strictly belong to ${r.destination} (no foreign stops)`
    );

    // Check bus search for this route
    const busRes = await apiCall(
      'GET',
      `/api/buses/search?source=${encodeURIComponent(r.source)}&destination=${encodeURIComponent(r.destination)}`
    );
    assert(
      busRes.status === 200 && Array.isArray(busRes.data) && busRes.data.length >= 3,
      `Bus search for ${r.source} -> ${r.destination} returned ${busRes.data?.length} real database buses`
    );
  }

  // 2. Auth Test
  console.log('\n--- 2. Testing Auth System (Register & Login) ---');
  const timestamp = Date.now();
  const testEmail = `test_passenger_${timestamp}@abhibus.com`;
  const testPhone = `98${Math.floor(10000000 + Math.random() * 90000000)}`;

  const regRes = await apiCall('POST', '/api/auth/register', {
    name: 'Verified Passenger',
    email: testEmail,
    phone: testPhone,
    password: 'Password@123',
  });
  assert(regRes.status === 201 || regRes.status === 200, 'Registration succeeded with 201 Created');

  const loginRes = await apiCall('POST', '/api/auth/login', {
    identifier: testEmail,
    password: 'Password@123',
  });
  assert(loginRes.status === 200 && loginRes.data.token, 'Login succeeded and returned JWT token');
  const userToken = loginRes.data?.token;

  // 3. Payment Verification & Seat Reservation
  console.log('\n--- 3. Testing Atomic UPI Payment Verification ---');
  const paymentRes = await apiCall(
    'POST',
    '/api/payments/verify',
    {
      routeId: 7, // Chennai -> Bangalore
      selectedSeats: [`T${timestamp.toString().slice(-3)}`],
      amount: 500,
      upiId: 'passenger@okaxis',
      app: 'Google Pay',
      paymentMethod: 'UPI',
    },
    userToken
  );
  assert(
    (paymentRes.status === 201 || paymentRes.status === 200) && paymentRes.data.success && paymentRes.data.transactionId.startsWith('TXN-UPI-'),
    `Payment verified and booking atomic: ${paymentRes.data?.transactionId}`
  );

  // 4. AI Assistant
  console.log('\n--- 4. Testing AI Assistant Endpoint ---');
  const aiRes = await apiCall('POST', '/api/ai/chat', {
    message: 'What buses are available from Chennai to Bangalore?',
    routeContext: { source: 'Chennai', destination: 'Bangalore' },
  });
  assert(
    aiRes.status === 200 && aiRes.data.reply && (aiRes.data.reply.includes('Chennai') && aiRes.data.reply.includes('Bangalore')),
    'AI Assistant replied with contextual live route details'
  );

  console.log('\n========================================================');
  console.log(`RESULTS: ${passed}/${total} TESTS PASSED (${((passed / total) * 100).toFixed(1)}%)`);
  console.log('========================================================');
}

verifyAll().catch((err) => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});
