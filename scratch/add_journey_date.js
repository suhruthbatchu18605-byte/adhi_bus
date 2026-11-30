const path = require('path');
const pool = require(path.join(__dirname, '../backend/db'));

async function addCol() {
  await pool.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS journey_date DATE DEFAULT CURRENT_DATE;`);
  await pool.query(`ALTER TABLE booking_seats ADD COLUMN IF NOT EXISTS journey_date DATE DEFAULT CURRENT_DATE;`);
  console.log("Columns added successfully!");
  process.exit(0);
}

addCol().catch(err => {
  console.error("Migration error:", err);
  process.exit(1);
});
