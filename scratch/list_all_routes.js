const path = require('path');
require(path.join(__dirname, '../backend/node_modules/dotenv')).config({ path: path.join(__dirname, '../backend/.env') });
const pool = require(path.join(__dirname, '../backend/db'));

async function listRoutes() {
  const res = await pool.query(`
    SELECT r.route_id, r.bus_id, b.bus_name, b.bus_number, r.source, r.destination, r.fare
    FROM routes r
    LEFT JOIN buses b ON r.bus_id = b.bus_id
    ORDER BY r.route_id
  `);
  console.log("Total routes:", res.rows.length);
  for (const r of res.rows) {
    console.log(`Route ID ${r.route_id}: Bus ${r.bus_id} (${r.bus_name || 'NO BUS'}) | ${r.source} -> ${r.destination} | Fare: ₹${r.fare}`);
  }
  await pool.end();
}

listRoutes().catch(console.error);
