const path = require('path');
require(path.join(__dirname, '../backend/node_modules/dotenv')).config({ path: path.join(__dirname, '../backend/.env') });
const pool = require(path.join(__dirname, '../backend/db'));

async function checkSeats() {
  const booked = await pool.query(`
    SELECT bs.seat_number, b.booking_id, b.user_id, b.status, b.journey_date
    FROM booking_seats bs
    JOIN bookings b ON bs.booking_id = b.booking_id
    WHERE bs.route_id = 7 AND b.status = 'Confirmed'
    ORDER BY bs.seat_number
  `);
  console.log("Currently booked seats on Route 7:");
  for (const r of booked.rows) {
    console.log(`Seat: ${r.seat_number} | Booking: ${r.booking_id} | User: ${r.user_id} | Date: ${r.journey_date}`);
  }
  await pool.end();
}

checkSeats();
