const { Client } = require('./backend/node_modules/pg');
require('./backend/node_modules/dotenv').config({ path: 'backend/.env' });

const client = new Client({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'adhi_bus',
  port: process.env.DB_PORT || 5432,
});

async function run() {
  await client.connect();
  console.log("Connected to PostgreSQL");

  const tables = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
  `);
  console.log("Tables:", tables.rows.map(r => r.table_name));

  for (const t of tables.rows.map(r => r.table_name)) {
    const cols = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = $1
    `, [t]);
    console.log(`\nColumns for ${t}:`);
    for (const c of cols.rows) {
      console.log(`  - ${c.column_name}: ${c.data_type}`);
    }
  }

  await client.end();
}

run().catch(console.error);
