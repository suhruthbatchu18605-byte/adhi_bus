const pool = require("./db");

async function checkCities() {
  const sources = await pool.query(`SELECT DISTINCT source FROM routes ORDER BY source`);
  const destinations = await pool.query(`SELECT DISTINCT destination FROM routes ORDER BY destination`);
  console.log("Sources:", sources.rows.map(r => r.source));
  console.log("Destinations:", destinations.rows.map(r => r.destination));
  await pool.end();
}

checkCities().catch(console.error);
