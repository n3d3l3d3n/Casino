const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function createDatabase() {
  const db = await open({
    filename: './db/database.sqlite',
    driver: sqlite3.Database
  });

  // Crée la table users si elle n'existe pas
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT,
      balance REAL DEFAULT 0
    )
  `);

  return db;
}

// ⚠️ Important : on exporte une PROMESSE
module.exports = createDatabase();
