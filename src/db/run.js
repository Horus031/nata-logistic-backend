import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Create or connect to SQLite database
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "app.db");
const db = new Database(dbPath);

try {
  // Rebuild the dev database from scratch on every run
  db.exec(`
    PRAGMA foreign_keys = OFF;
    DROP TABLE IF EXISTS customs_sheet_jobs;
    DROP TABLE IF EXISTS role_permissions;
    DROP TABLE IF EXISTS jobs;
    DROP TABLE IF EXISTS customs_sheets;
    DROP TABLE IF EXISTS cost_norms;
    DROP TABLE IF EXISTS users;
    DROP TABLE IF EXISTS permissions;
    DROP TABLE IF EXISTS roles;
    PRAGMA foreign_keys = ON;
  `);

  // Read the migration SQL file
  const migrationPath = path.join(__dirname, "migration.sql");
  const sql = fs.readFileSync(migrationPath, "utf8");

  // Split by semicolon and filter empty statements
  const statements = sql
    .split(";")
    .map((stmt) => stmt.trim())
    .filter((stmt) => stmt.length > 0);

  console.log(`Found ${statements.length} SQL statements to execute...`);

  // Execute each statement
  statements.forEach((statement, index) => {
    try {
      db.exec(statement);
      console.log(`✓ Statement ${index + 1} executed successfully`);
    } catch (error) {
      console.error(`✗ Error executing statement ${index + 1}:`);
      console.error(`  ${statement.substring(0, 50)}...`);
      console.error(`  Error: ${error.message}`);
      throw error;
    }
  });

  console.log("\n✓ All migrations completed successfully!");
  console.log(`Database created at: ${dbPath}`);

} catch (error) {
  console.error("\n✗ Migration failed:", error.message);
  process.exit(1);
} finally {
  db.close();
}
