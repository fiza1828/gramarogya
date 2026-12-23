// Creates the tables, and loads the seed data the first time only.
// The database is the one named by DB_NAME, so the scripts' own
// CREATE DATABASE / USE gram_arogya statements are skipped.
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });
const mysql = require("mysql2/promise");

function readSql(name) {
    return fs
        .readFileSync(path.resolve(__dirname, "..", "..", "sql", name), "utf8")
        .replace(/^(CREATE DATABASE|USE)\b[^;]*;/gm, "");
}

async function setup() {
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
        const [[{ count }]] = await conn.query("SELECT COUNT(*) AS count FROM clinics");
        if (count === 0) {
            await conn.query(readSql("seed.sql"));
            console.log("Database created and seeded.");
        } else {
            console.log("Database already has data; seed skipped.");
        }
    } finally {
        await conn.end();
    }
}

setup().catch((err) => {
    console.error(`Database setup failed: ${err.message}`);
    process.exit(1);
});
