const path = require('path');
require(path.join(__dirname, '../backend/node_modules/dotenv')).config({ path: path.join(__dirname, '../backend/.env') });
const pool = require(path.join(__dirname, '../backend/db'));
const jwt = require(path.join(__dirname, '../backend/node_modules/jsonwebtoken'));
const http = require('http');

const JWT_SECRET = process.env.JWT_SECRET || "your_existing_jwt_secret";

let server;
let port = 5000;

function postRequest(endpoint, body, token = null) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload)
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request({
      hostname: '127.0.0.1',
      port: port,
      path: endpoint,
      method: 'POST',
      headers: headers
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function runTests() {
  console.log("=== COMPREHENSIVE PAYMENT & AUTH VERIFICATION ===");

  // Ensure app server is listening
  const app = require('../backend/server');
  // Check if port 5000 is reachable, otherwise start test server on 5002
  const checkPort = await new Promise((resolve) => {
    const tester = http.get('http://127.0.0.1:5000/', (res) => {
      resolve(true);
    }).on('error', () => {
      resolve(false);
    });
  });

  if (!checkPort) {
    port = 5002;
    await new Promise((resolve) => {
      server = app.listen(port, "127.0.0.1", () => {
        console.log(`Test server listening on port ${port}`);
        resolve();
      });
    });
  } else {
    console.log("Connected to existing server on port 5000");
  }

  // 1. Test Login to get authentic token
  const loginRes = await postRequest('/api/auth/login', {
    identifier: 'pavansaimajeti@gmail.com',
    password: 'password123'
  });
  console.log("1. Login response status:", loginRes.status);
  if (loginRes.status !== 200 || !loginRes.body.token) {
    throw new Error("Login failed: " + JSON.stringify(loginRes.body));
  }
  const validToken = loginRes.body.token;
  console.log("   ✓ Acquired authentic JWT token for user:", loginRes.body.user.email);

  // 2. Test Google Auth endpoint
  const googleRes = await postRequest('/api/auth/google', {
    name: 'Pavan Sai Google',
    email: 'pavansaimajeti@gmail.com',
    phone: '8858405555'
  });
  console.log("2. Google Login response status:", googleRes.status);
  if (googleRes.status !== 200 || !googleRes.body.token) {
    throw new Error("Google login failed: " + JSON.stringify(googleRes.body));
  }
  const googleToken = googleRes.body.token;
  const decodedGoogle = jwt.verify(googleToken, JWT_SECRET);
  console.log("   ✓ Verified authentic Google JWT for user_id:", decodedGoogle.user_id);

  // 3. Test Payment verification with EXPIRED token (must fail with 401)
  const expiredToken = jwt.sign({ user_id: 9 }, JWT_SECRET, { expiresIn: "-10s" });
  const expiredRes = await postRequest('/api/payments/verify', {
    route_id: 7,
    seat_numbers: ['3A'],
    amount: 519,
    payment_method: 'UPI',
    upi_app: 'Google Pay',
    upi_id: 'test@okaxis'
  }, expiredToken);
  console.log("3. Expired token response status:", expiredRes.status, "message:", expiredRes.body.message);
  if (expiredRes.status !== 401 || !expiredRes.body.message.includes("Invalid or expired token")) {
    throw new Error("Expected 401 Invalid or expired token, got: " + expiredRes.status);
  }
  console.log("   ✓ Expired token correctly rejected with 401.");

  // 4. Test Payment verification with MALFORMED / DEMO token (must fail with 401)
  const malformedRes = await postRequest('/api/payments/verify', {
    route_id: 7,
    seat_numbers: ['3A'],
    amount: 519,
    payment_method: 'UPI'
  }, "demo_google_jwt_token_123456789");
  console.log("4. Malformed token response status:", malformedRes.status, "message:", malformedRes.body.message);
  if (malformedRes.status !== 401) {
    throw new Error("Expected 401 for malformed token, got: " + malformedRes.status);
  }
  console.log("   ✓ Malformed demo token correctly rejected with 401.");

  // 5. Test Payment verification without token (must fail with 401)
  const noTokenRes = await postRequest('/api/payments/verify', {
    route_id: 7,
    seat_numbers: ['3A'],
    amount: 519
  });
  console.log("5. No token response status:", noTokenRes.status, "message:", noTokenRes.body.message);
  if (noTokenRes.status !== 401 || !noTokenRes.body.message.includes("Token required")) {
    throw new Error("Expected 401 Token required, got: " + noTokenRes.status);
  }
  console.log("   ✓ Missing token correctly rejected with 401.");

  // 6. Test Successful Payment Verification on a test journey date
  const testDate = "2026-12-15"; // Clean future date
  const testSeat = "T99";
  const payRes = await postRequest('/api/payments/verify', {
    route_id: 7,
    seat_numbers: [testSeat],
    amount: 519,
    payment_method: 'UPI',
    upi_app: 'Google Pay',
    upi_id: 'pavansai@okhdfcbank',
    journey_date: testDate
  }, validToken);

  console.log("6. Payment verification status:", payRes.status, "success:", payRes.body.success);
  if (payRes.status !== 201 || !payRes.body.success || !payRes.body.transactionId) {
    throw new Error("Payment verification failed: " + JSON.stringify(payRes.body));
  }
  const createdBookingId = payRes.body.booking.booking_id;
  const createdTxnId = payRes.body.transactionId;
  console.log(`   ✓ Payment verified! Booking ID: ${createdBookingId}, Transaction ID: ${createdTxnId}`);

  // 7. Verify booking in PostgreSQL
  const dbBooking = await pool.query("SELECT * FROM bookings WHERE booking_id = $1", [createdBookingId]);
  console.log("7. DB Booking record found:", dbBooking.rows.length === 1);
  console.log("   Status:", dbBooking.rows[0].status, "Total Amount:", dbBooking.rows[0].total_amount);
  if (dbBooking.rows[0].status !== 'Confirmed') {
    throw new Error("Booking status in DB is not Confirmed!");
  }

  // 8. Verify payment record in PostgreSQL payments table
  const dbPayment = await pool.query("SELECT * FROM payments WHERE transaction_id = $1", [createdTxnId]);
  console.log("8. DB Payments table record found:", dbPayment.rows.length === 1);
  if (dbPayment.rows.length > 0) {
    console.log("   Payment Method:", dbPayment.rows[0].payment_method, "UPI App:", dbPayment.rows[0].upi_app);
  }

  // 9. Test Retry with the same parameters (Idempotency / duplicate prevention)
  const retryRes = await postRequest('/api/payments/verify', {
    route_id: 7,
    seat_numbers: [testSeat],
    amount: 519,
    payment_method: 'UPI',
    upi_app: 'Google Pay',
    upi_id: 'pavansai@okhdfcbank',
    journey_date: testDate
  }, validToken);
  console.log("9. Retry payment verification status:", retryRes.status, "success:", retryRes.body.success);
  if (retryRes.status !== 200 || !retryRes.body.success) {
    throw new Error("Retry failed: " + JSON.stringify(retryRes.body));
  }
  if (retryRes.body.booking.booking_id !== createdBookingId) {
    throw new Error("Retry created a DUPLICATE booking instead of returning existing!");
  }
  console.log("   ✓ Retry returned existing booking without creating duplicate!");

  // Clean up the test booking and seat created during this test
  await pool.query("DELETE FROM bookings WHERE booking_id = $1", [createdBookingId]);
  console.log("Cleaned up temporary test record successfully.");

  if (server) {
    server.close();
  }
  await pool.end();
  console.log("\nALL VERIFICATION TESTS PASSED SUCCESSFULLY! ✓");
  process.exit(0);
}

runTests().catch(err => {
  console.error("Test Suite Failed:", err);
  if (server) server.close();
  pool.end();
  process.exit(1);
});
