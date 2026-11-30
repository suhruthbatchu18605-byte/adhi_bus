const path = require('path');
require(path.join(__dirname, '../backend/node_modules/dotenv')).config({ path: path.join(__dirname, '../backend/.env') });
const pool = require(path.join(__dirname, '../backend/db'));
const jwt = require(path.join(__dirname, '../backend/node_modules/jsonwebtoken'));

async function testPaymentVerify() {
  try {
    const JWT_SECRET = process.env.JWT_SECRET || "your_existing_jwt_secret";
    
    // Create token for user 9 (pavansaimajeti@gmail.com)
    const token = jwt.sign({ user_id: 9 }, JWT_SECRET, { expiresIn: "1d" });
    console.log("Generated valid token for user 9:", token.substring(0, 25) + "...");

    // Test verifyToken decoding
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log("Decoded user_id:", decoded.user_id);

    // Check route 7 (Chennai -> Bangalore)
    const routeRes = await pool.query("SELECT * FROM routes WHERE route_id = 7");
    console.log("Route 7:", routeRes.rows[0]);

    // Check seat 1C availability
    const seatCheck = await pool.query(`
      SELECT bs.seat_number, b.status, b.journey_date
      FROM booking_seats bs
      JOIN bookings b ON bs.booking_id = b.booking_id
      WHERE bs.route_id = 7 AND bs.seat_number = '1C'
    `);
    console.log("Current 1C seat records in DB:", seatCheck.rows);

    await pool.end();
  } catch (e) {
    console.error("Test error:", e);
    await pool.end();
  }
}

testPaymentVerify();
