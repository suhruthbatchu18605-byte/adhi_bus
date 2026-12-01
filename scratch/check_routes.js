const { Pool } = require("pg");
require("dotenv").config({ path: "backend/.env" });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  const res = await pool.query(`
    SELECT r.route_id, r.bus_id, b.bus_name, b.bus_type, r.source, r.destination, r.departure_time, r.arrival_time, r.fare
    FROM routes r
    LEFT JOIN buses b ON r.bus_id = b.bus_id
    ORDER BY r.source, r.destination, r.route_id
  `);
  console.log("Total routes:", res.rows.length);
  console.table(res.rows);
  await pool.end();
}

main().catch(console.error);
