import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, "database.db");
export const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

const schemaPath = path.join(__dirname, "schema.sql");
const schema = fs.readFileSync(schemaPath, "utf-8");
db.exec(schema);

function runMigrations() {
  db.exec(`
      CREATE TABLE IF NOT EXISTS migrations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL UNIQUE,
          executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
  `);

  const migrationsDir = path.join(__dirname, "migrations");

  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  const executedMigrations = db
    .prepare("SELECT name FROM migrations")
    .all()
    .map((m) => m.name);

  for (const file of files) {
    if (!executedMigrations.includes(file)) {
      console.log(`Applying migration: ${file}...`);
      const migrationSql = fs.readFileSync(path.join(migrationsDir, file), "utf-8");

      try {
        db.transaction(() => {
          db.exec(migrationSql);
          db.prepare("INSERT INTO migrations (name) VALUES (?)").run(file);
        })();
        console.log(`Migration ${file} applied successfully.`);
      } catch (err) {
        console.error(`Error applying migration ${file}:`, err.message);
        process.exit(1);
      }
    }
  }
}

runMigrations();
