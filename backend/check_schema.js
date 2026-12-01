const pool = require("./db");

async function checkSchema() {
  const res = await pool.query(`
    SELECT table_name, column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name IN ('bookings', 'booking_seats', 'routes', 'buses')
    ORDER BY table_name, ordinal_position
  `);
  console.table(res.rows);
  await pool.end();
}

checkSchema().catch(console.error);
