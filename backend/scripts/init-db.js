// Creates the tables and loads the sample data. Safe to run on every deploy:
// sample data is only loaded into an empty database, so later edits are kept.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const sql = (file) => fs.readFileSync(path.resolve(__dirname, "..", "..", "sql", file), "utf8");

async function initDb() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        multipleStatements: true
    });
    try {
        // The SQL files create and select the "gram_arogya" database themselves.
        await conn.query(sql("mysql_schema.sql"));
        const [[{ count }]] = await conn.query("SELECT COUNT(*) AS count FROM languages");
        if (count === 0) {
            await conn.query(sql("seed.sql"));
            console.log("Sample data loaded.");
        }
    } finally {
        await conn.end();
    }
    if (process.env.SEED_DEMO_USERS === "true") {
        execFileSync(process.execPath, [path.join(__dirname, "seed-users.js")], { stdio: "inherit" });
    }
    console.log("Database ready.");
}

initDb().catch((err) => {
    console.error("Database setup failed:", err.message);
    process.exit(1);
});
