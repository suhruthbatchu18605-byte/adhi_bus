const path = require('path');
require(path.join(__dirname, '../backend/node_modules/dotenv')).config({ path: path.join(__dirname, '../backend/.env') });

const pool = require(path.join(__dirname, '../backend/db'));

async function inspectDb() {
  try {
    console.log("=== DB CONNECTION INFO ===");
    const infoRes = await pool.query(`
      SELECT 
        current_database() as db_name,
        current_user as db_user,
        version() as pg_version;
    `);
    console.log("Connected DB Name:", infoRes.rows[0].db_name);
    console.log("Connected DB User:", infoRes.rows[0].db_user);
    console.log("PostgreSQL Version:", infoRes.rows[0].pg_version);

    console.log("\n=== ALL PUBLIC TABLES ===");
    const tablesRes = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    const allTables = tablesRes.rows.map(r => r.table_name);
    console.log("Tables found:", allTables);

    const requiredTables = ['users', 'buses', 'routes', 'bookings', 'booking_seats'];
    console.log("\n=== REQUIRED TABLES STATUS ===");
    for (const tbl of requiredTables) {
      const exists = allTables.includes(tbl);
      if (exists) {
        const countRes = await pool.query(`SELECT COUNT(*) as cnt FROM "${tbl}";`);
        console.log(`- ${tbl}: EXISTS (Row count: ${countRes.rows[0].cnt})`);
      } else {
        console.log(`- ${tbl}: MISSING`);
      }
    }

    console.log("\n=== DETAILED SCHEMA FOR REQUIRED TABLES ===");
    for (const tbl of requiredTables) {
      if (allTables.includes(tbl)) {
        console.log(`\n--- Table: ${tbl} ---`);
        const colRes = await pool.query(`
          SELECT column_name, data_type, is_nullable, column_default
          FROM information_schema.columns
          WHERE table_schema = 'public' AND table_name = $1
          ORDER BY ordinal_position;
        `, [tbl]);
        for (const col of colRes.rows) {
          console.log(`  ${col.column_name} (${col.data_type}) | Nullable: ${col.is_nullable} | Default: ${col.column_default || 'none'}`);
        }

        const constrRes = await pool.query(`
          SELECT 
            conname AS constraint_name,
            contype AS constraint_type,
            pg_get_constraintdef(c.oid) as definition
          FROM pg_constraint c
          JOIN pg_class t ON c.conrelid = t.oid
          JOIN pg_namespace n ON t.relnamespace = n.oid
          WHERE n.nspname = 'public' AND t.relname = $1;
        `, [tbl]);
        if (constrRes.rows.length > 0) {
          console.log(`  Constraints:`);
          for (const c of constrRes.rows) {
            console.log(`    [${c.constraint_type}] ${c.constraint_name}: ${c.definition}`);
          }
        }
      }
    }

    console.log("\n=== INSPECTION COMPLETE ===");
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error("Database Inspection Error:", err.message);
    if (err.stack) console.error(err.stack);
    process.exit(1);
  }
}

inspectDb();
