const path = require('path');
const pool = require(path.join(__dirname, '../backend/db'));

async function q() {
  for (const t of ['buses', 'routes', 'users', 'bookings', 'booking_seats']) {
    const cols = await pool.query(
      "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position",
      [t]
    );
    console.log(`\nTable: ${t}`);
    console.table(cols.rows);
  }
  process.exit(0);
}

q().catch(err => {
  console.error(err);
  process.exit(1);
});
