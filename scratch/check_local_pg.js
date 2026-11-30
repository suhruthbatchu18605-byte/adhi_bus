const path = require('path');
const { Client } = require(path.join(__dirname, '../backend/node_modules/pg'));

async function checkLocalPg() {
  const passwordsToTry = ['postgres', 'suh@ruth@77@77B', 'admin', 'root', '1234'];
  const dbsToTry = ['adhi_bus', 'postgres', 'abhibus'];
  
  for (const db of dbsToTry) {
    for (const pw of passwordsToTry) {
      const client = new Client({
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: pw,
        database: db,
        connectionTimeoutMillis: 2000
      });
      try {
        await client.connect();
        console.log(`Connected to LOCAL postgres on db "${db}" with user "postgres"!`);
        const tablesRes = await client.query(`
          SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;
        `);
        console.log("Local Tables:", tablesRes.rows.map(r => r.table_name));
        for (const t of ['users', 'buses', 'routes', 'bookings', 'booking_seats']) {
          if (tablesRes.rows.map(r => r.table_name).includes(t)) {
            const cnt = await client.query(`SELECT COUNT(*) as cnt FROM "${t}";`);
            console.log(`  ${t}: ${cnt.rows[0].cnt} rows`);
          }
        }
        await client.end();
        process.exit(0);
      } catch (err) {
        // failed
      }
    }
  }
  console.log("Could not connect to local PostgreSQL or local PostgreSQL not running with tested credentials.");
  process.exit(0);
}

checkLocalPg();
