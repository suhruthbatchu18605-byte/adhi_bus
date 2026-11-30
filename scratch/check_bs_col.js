const path = require('path');
require(path.join(__dirname, '../backend/node_modules/dotenv')).config({ path: path.join(__dirname, '../backend/.env') });
const pool = require(path.join(__dirname, '../backend/db'));

async function inspectBookingSeats() {
  const cols = await pool.query(`
    SELECT column_name, data_type, is_nullable, column_default
    FROM information_schema.columns
    WHERE table_name = 'booking_seats'
  `);
  console.log("booking_seats columns:", cols.rows);

  const constrs = await pool.query(`
    SELECT conname, contype, pg_get_constraintdef(oid)
    FROM pg_constraint
    WHERE conrelid = 'booking_seats'::regclass
  `);
  console.log("booking_seats constraints:", constrs.rows);

  // Also test a simple insert in a transaction and rollback to see the exact error
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const testIns = await client.query(`
      INSERT INTO booking_seats (booking_id, route_id, seat_number, journey_date, created_at)
      VALUES (5, 7, 'TEST_XYZ', '2026-12-01', NOW())
    `);
    console.log("Test insert succeeded:", testIns.rowCount);
    await client.query("ROLLBACK");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Test insert ERROR:", err.message);
  } finally {
    client.release();
  }

  await pool.end();
}

inspectBookingSeats().catch(console.error);
