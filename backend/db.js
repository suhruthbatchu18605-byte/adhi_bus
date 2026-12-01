const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { Pool } = require("pg");

const pool = new Pool({
    user: process.env.DB_USER || "postgres",
    host: process.env.DB_HOST || "localhost",
    database: process.env.DB_NAME || "abhibus",
    password: String(process.env.DB_PASSWORD || "suhruth@2007"),
    port: Number(process.env.DB_PORT || 5432),
    ssl: (process.env.DB_HOST && !process.env.DB_HOST.includes("localhost") && !process.env.DB_HOST.includes("127.0.0.1"))
        ? { rejectUnauthorized: false }
        : false,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
});

// Idle client error handler to prevent unhandled background disconnect crashes
pool.on("error", (err) => {
    console.error("PostgreSQL Pool Background Event:", err.message);
});

pool.connect()
    .then(client => {
        console.log("PostgreSQL Connected Successfully");
        client.release();
    })
    .catch(err => {
        console.error("Database Connection Error:", err.message);
    });

module.exports = pool;