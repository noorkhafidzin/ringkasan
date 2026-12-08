import "server-only";

import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema";

export type AppDatabase = BetterSQLite3Database<typeof schema> & {
  $client: Database.Database;
};

const globalForDb = globalThis as unknown as {
  __ringkasanDb?: AppDatabase;
  __ringkasanSqlite?: Database.Database;
};

function createDatabase(): AppDatabase {
  const file = path.resolve(
    process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "app.db"),
  );
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");

  const db = drizzle(sqlite, { schema });

  const migrationsFolder =
    process.env.DRIZZLE_MIGRATIONS_DIR ??
    path.join(process.cwd(), "drizzle");
  migrate(db, { migrationsFolder });

  globalForDb.__ringkasanSqlite = sqlite;
  return db;
}

export const db: AppDatabase =
  globalForDb.__ringkasanDb ?? createDatabase();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__ringkasanDb = db;
}
