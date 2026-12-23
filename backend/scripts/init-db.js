// Creates any missing tables and loads the starter data into an empty database.
// Safe to run on every deploy: existing data is never overwritten.
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });
const mysql = require("mysql2/promise");

// The SQL files target "gram_arogya"; run them against DB_NAME instead.
function readSql(name) {
    return fs
        .readFileSync(path.resolve(__dirname, "..", "..", "sql", name), "utf8")
        .replace(/^CREATE DATABASE[^;]*;/m, "")
        .replace(/^USE \w+;/m, "");
}

async function main() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "gram_arogya",
        multipleStatements: true
    });
    try {
        await conn.query(readSql("mysql_schema.sql"));
        const [[{ total }]] = await conn.query("SELECT COUNT(*) AS total FROM clinics");
        if (total === 0) {
            await conn.query(readSql("seed.sql"));
            console.log("Database initialised with starter data.");
        } else {
            console.log("Database already has data; starter data skipped.");
        }
    } finally {
        await conn.end();
    }
}

main().catch((err) => {
    console.error(`Database initialisation failed: ${err.message}`);
    process.exit(1);
});
