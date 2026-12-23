// Creates the tables in the configured database and loads the seed data the first time.
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });
const mysql = require("mysql2/promise");

// The SQL files target a database called gram_arogya; here DB_NAME decides.
function readSql(file) {
    return fs
        .readFileSync(path.resolve(__dirname, "..", "..", "sql", file), "utf8")
        .replace(/^(CREATE DATABASE|USE)\b[^;]*;/gm, "");
}

async function main() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "gram_arogya",
        multipleStatements: true,
        allowPublicKeyRetrieval: true
    });
    try {
        await conn.query(readSql("mysql_schema.sql"));
        const [[{ clinics }]] = await conn.query("SELECT COUNT(*) AS clinics FROM clinics");
        // Seeding again would overwrite clinics and doctors edited in the app.
        if (!clinics) await conn.query(readSql("seed.sql"));
        console.log("Database ready.");
    } finally {
        await conn.end();
    }
}

main().catch((err) => {
    console.error("Database setup failed:", err.message);
    process.exit(1);
});
