const pool = require("./db");

async function checkSpaces() {
  const res = await pool.query(`
    SELECT route_id, source, destination, LENGTH(source) as slen, LENGTH(TRIM(source)) as tslen, LENGTH(destination) as dlen, LENGTH(TRIM(destination)) as tdlen
    FROM routes
    WHERE LENGTH(source) != LENGTH(TRIM(source)) OR LENGTH(destination) != LENGTH(TRIM(destination))
  `);
  console.log("Routes with whitespace issues:", res.rows);
  await pool.end();
}

checkSpaces().catch(console.error);
