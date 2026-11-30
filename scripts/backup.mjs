#!/usr/bin/env node
/**
 * Backup SQLite database menggunakan better-sqlite3 (tanpa dependensi CLI eksternal).
 *
 * Pemakaian:
 *   npm run backup
 *   atau: node scripts/backup.mjs
 */
import path from "node:path";
import fs from "node:fs";
import Database from "better-sqlite3";

const dbPath =
  process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "app.db");
const backupDir =
  process.env.BACKUP_DIR ?? path.join(process.cwd(), "backups");

if (!fs.existsSync(dbPath)) {
  console.error(`Database tidak ditemukan: ${dbPath}`);
  process.exit(1);
}

fs.mkdirSync(backupDir, { recursive: true });

const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const backupFile = path.join(backupDir, `app-${ts}.db`);

const db = new Database(dbPath, { readonly: true });

try {
  // SQLite VACUUM INTO membuat snapshot konsisten walaupun ada transaksi bersamaan
  // Gunakan double backslash untuk path Windows
  const safePath = backupFile.replaceAll("\\", "/");
  db.prepare(`VACUUM INTO '${safePath}'`).run();
  console.log(`✓ Backup berhasil: ${backupFile}`);
} finally {
  db.close();
}

// Pertahankan hanya 7 backup terakhir
const files = fs
  .readdirSync(backupDir)
  .filter((f) => f.endsWith(".db"))
  .sort();

if (files.length > 7) {
  const toDelete = files.slice(0, files.length - 7);
  for (const f of toDelete) {
    fs.unlinkSync(path.join(backupDir, f));
    console.log(`  Hapus backup lama: ${f}`);
  }
}
