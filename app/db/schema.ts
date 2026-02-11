import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "../../data/scheduler.db");

// Ensure data directory exists
import fs from "fs";
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

// Initialize schema
db.exec(`
  -- Scheduled discounts table
  CREATE TABLE IF NOT EXISTS scheduled_discounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop TEXT NOT NULL,
    discount_id TEXT,
    title TEXT NOT NULL,
    code TEXT NOT NULL,
    discount_type TEXT NOT NULL DEFAULT 'percentage',
    discount_value REAL NOT NULL,
    applies_to TEXT DEFAULT 'all',
    minimum_requirements TEXT DEFAULT 'none',
    minimum_value REAL,
    usage_limit INTEGER,
    one_per_customer INTEGER DEFAULT 0,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    status TEXT DEFAULT 'scheduled',
    template_id INTEGER,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (template_id) REFERENCES discount_templates(id)
  );

  -- Discount templates table
  CREATE TABLE IF NOT EXISTS discount_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop TEXT NOT NULL,
    name TEXT NOT NULL,
    discount_type TEXT NOT NULL DEFAULT 'percentage',
    discount_value REAL NOT NULL,
    applies_to TEXT DEFAULT 'all',
    minimum_requirements TEXT DEFAULT 'none',
    minimum_value REAL,
    usage_limit INTEGER,
    one_per_customer INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  -- Job execution log
  CREATE TABLE IF NOT EXISTS job_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scheduled_discount_id INTEGER,
    action TEXT NOT NULL,
    status TEXT NOT NULL,
    message TEXT,
    executed_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scheduled_discount_id) REFERENCES scheduled_discounts(id)
  );

  -- Create indexes for common queries
  CREATE INDEX IF NOT EXISTS idx_scheduled_discounts_shop ON scheduled_discounts(shop);
  CREATE INDEX IF NOT EXISTS idx_scheduled_discounts_status ON scheduled_discounts(status);
  CREATE INDEX IF NOT EXISTS idx_scheduled_discounts_start ON scheduled_discounts(start_time);
  CREATE INDEX IF NOT EXISTS idx_scheduled_discounts_end ON scheduled_discounts(end_time);
`);

export default db;
