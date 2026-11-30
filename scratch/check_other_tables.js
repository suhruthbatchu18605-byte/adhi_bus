const path = require('path');
require(path.join(__dirname, '../backend/node_modules/dotenv')).config({ path: path.join(__dirname, '../backend/.env') });
const pool = require(path.join(__dirname, '../backend/db'));

async function inspectOtherTables() {
  try {
    const tables = ['abhi_bus_buses', 'userss', 'merchants', 'recharges', 'transactions', 'wallets'];
    for (const t of tables) {
      try {
        const res = await pool.query(`SELECT COUNT(*) as cnt FROM "${t}";`);
        console.log(`Table ${t}: ${res.rows[0].cnt} rows`);
      } catch (e) {
        console.log(`Table ${t}: error ${e.message}`);
      }
    }
    await pool.end();
  } catch (err) {
    console.error(err);
  }
}
inspectOtherTables();
