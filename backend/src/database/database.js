const Database = require('better-sqlite3');
const path = require('path');

function createDatabase(dbPath = path.join(__dirname, '../../production.db')) {
    const db = new Database(dbPath);

    db.pragma('journal_mode = WAL');

    db.exec(`
        CREATE TABLE IF NOT EXISTS production_orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_name TEXT NOT NULL,
            quantity INTEGER NOT NULL CHECK(quantity > 0),
            status TEXT NOT NULL DEFAULT 'Pending',
            due_date TEXT NOT NULL
        )
    `);

    return db;
}

module.exports = { createDatabase };