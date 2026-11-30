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

async function runRouteTests() {
  console.log("=== VERIFYING ROUTE NOT FOUND FIX AND SEAT 1A PAYMENT ===");

  const app = require('../backend/server');
  const checkPort = await new Promise((resolve) => {
    http.get('http://127.0.0.1:5000/', () => resolve(true)).on('error', () => resolve(false));
  });

  if (!checkPort) {
    port = 5003;
    await new Promise((resolve) => {
      server = app.listen(port, "127.0.0.1", () => {
        console.log(`Test server running on port ${port}`);
        resolve();
      });
    });
  } else {
    console.log("Connected to existing server on port 5000");
  }

  // Login as pavansaimajeti@gmail.com
  const loginRes = await postRequest('/api/auth/login', {
    identifier: 'pavansaimajeti@gmail.com',
    password: 'password123'
  });
  if (loginRes.status !== 200 || !loginRes.body.token) {
    throw new Error("Login failed");
  }
  const token = loginRes.body.token;
  console.log("✓ Logged in as:", loginRes.body.user.email);

  // Test Case A: The EXACT request that caused the error (route_id: 1, Chennai -> Bangalore, seat 1A, amount: 539)
  console.log("\n--- Test Case A: Route ID 1 with Chennai -> Bangalore and Seat 1A ---");
  const testDate = "2026-12-01"; // Tomorrow's date
  const fixTestRes = await postRequest('/api/payments/verify', {
    route_id: 1, // The fallback ID that previously threw "Bus route not found"
    bus_id: 3,
    source: "Chennai",
    destination: "Bangalore",
    seat_numbers: ["1A"],
    amount: 539, // Total payable amount from user's screenshot/prompt
    payment_method: "UPI",
    upi_app: "Google Pay",
    upi_id: "pavansaimajeti@okhdfcbank",
    journey_date: testDate
  }, token);

  console.log("Response status:", fixTestRes.status);
  console.log("Response body:", fixTestRes.body);

  if (fixTestRes.status !== 201 || !fixTestRes.body.success) {
    throw new Error("Failed to verify payment with recovered route: " + JSON.stringify(fixTestRes.body));
  }

  const bookingId = fixTestRes.body.booking.booking_id;
  const txnId = fixTestRes.body.transactionId;
  console.log(`✓ "Bus route not found" RESOLVED! Successfully booked Route ${fixTestRes.body.booking.route_id} (${fixTestRes.body.booking.source} -> ${fixTestRes.body.booking.destination}) with Seat 1A.`);

  // Test Case B: Verify Database records
  console.log("\n--- Test Case B: Verify Database persistence ---");
  const dbBooking = await pool.query("SELECT * FROM bookings WHERE booking_id = $1", [bookingId]);
  console.log("Booking in DB:", dbBooking.rows[0]);
  if (dbBooking.rows[0].status !== 'Confirmed' || Number(dbBooking.rows[0].total_amount) !== 539) {
    throw new Error("Booking verification in DB failed");
  }

  const dbSeat = await pool.query("SELECT * FROM booking_seats WHERE booking_id = $1", [bookingId]);
  console.log("Seat in DB:", dbSeat.rows[0]);
  if (dbSeat.rows[0].seat_number !== '1A') {
    throw new Error("Seat 1A was not recorded in booking_seats");
  }

  const dbPayment = await pool.query("SELECT * FROM payments WHERE transaction_id = $1", [txnId]);
  console.log("Payment in DB:", dbPayment.rows[0]);
  if (dbPayment.rows.length === 0 || Number(dbPayment.rows[0].amount) !== 539) {
    throw new Error("Payment record not found in payments table");
  }

  // Test Case C: Retry payment (Idempotency)
  console.log("\n--- Test Case C: Retry payment with same parameters ---");
  const retryRes = await postRequest('/api/payments/verify', {
    route_id: fixTestRes.body.booking.route_id,
    seat_numbers: ["1A"],
    amount: 539,
    journey_date: testDate
  }, token);

  console.log("Retry response status:", retryRes.status);
  if (retryRes.status !== 200 || retryRes.body.booking.booking_id !== bookingId) {
    throw new Error("Retry did not return existing booking!");
  }
  console.log("✓ Retry successfully returned existing booking without duplication!");

  // Clean up test booking to keep database clean
  await pool.query("DELETE FROM bookings WHERE booking_id = $1", [bookingId]);
  console.log("Cleaned up test booking.");

  if (server) server.close();
  await pool.end();
  console.log("\nALL TESTS PASSED! Route ID mapping and Seat 1A payment verification are fully resolved! ✓");
  process.exit(0);
}

runRouteTests().catch(err => {
  console.error("Test failed:", err);
  if (server) server.close();
  pool.end();
  process.exit(1);
});
