import "server-only";

import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { db } from "@/db";
import {
  createBackupArchive,
  isBackupName,
  parseBackupArchive,
} from "./backup-format";
import { isStoredName, uploadDir } from "./uploads";

export type BackupKind = "full" | "database";

export interface BackupEntry {
  name: string;
  kind: BackupKind;
  createdAt: number;
  sizeBytes: number;
  databaseBytes: number;
  uploadFiles: number;
  uploadBytes: number;
}

export interface RestoreResult {
  name: string;
  kind: BackupKind;
  uploadsRestored: boolean;
  uploadFiles: number;
}

export interface BackupDownload {
  fileName: string;
  contentType: string;
  data: Uint8Array;
}

export const BACKUP_LIMIT = 7;

const REQUIRED_TABLES = [
  "subjects",
  "summaries",
  "quizzes",
  "questions",
  "attempts",
  "user_settings",
];

let operationInProgress = false;

function resolveRuntimePath(value: string | undefined, fallback: string): string {
  return path.resolve(value ?? fallback);
}

export function databaseFilePath(): string {
  return resolveRuntimePath(
    process.env.DATABASE_PATH,
    path.join(process.cwd(), "data", "app.db"),
  );
}

export function backupDirectory(): string {
  return resolveRuntimePath(
    process.env.BACKUP_DIR,
    path.join(process.cwd(), "backups"),
  );
}

async function ensureBackupDirectory(): Promise<string> {
  const root = backupDirectory();

  try {
    await fs.mkdir(root, { recursive: true });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "EACCES" || code === "EPERM" || code === "EROFS") {
      throw new Error(
        `Folder backup tidak dapat ditulis (${root}). Periksa izin folder untuk pengguna aplikasi.`,
      );
    }
    throw error;
  }

  return root;
}

export function displayRuntimePath(target: string): string {
  const relative = path.relative(process.cwd(), target);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
    return target;
  }
  return relative.split(path.sep).join("/");
}

async function statOrNull(target: string) {
  try {
    return await fs.stat(target);
  } catch {
    return null;
  }
}

async function readFileOrNull(target: string): Promise<Uint8Array | null> {
  try {
    return await fs.readFile(target);
  } catch {
    return null;
  }
}

async function storedUploadFiles(dir: string) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  const files: { name: string; size: number }[] = [];
  for (const entry of entries) {
    if (!entry.isFile() || !isStoredName(entry.name)) continue;
    const stat = await statOrNull(path.join(dir, entry.name));
    if (stat) files.push({ name: entry.name, size: stat.size });
  }
  return files;
}

async function listStoredNames(dir: string): Promise<string[]> {
  return (await storedUploadFiles(dir)).map((file) => file.name);
}

async function readManifest(dir: string): Promise<{ createdAt?: number } | null> {
  try {
    const raw = await fs.readFile(path.join(dir, "manifest.json"), "utf8");
    const parsed = JSON.parse(raw) as { createdAt?: unknown };
    return typeof parsed.createdAt === "number"
      ? { createdAt: parsed.createdAt }
      : null;
  } catch {
    return null;
  }
}

async function backupSource(name: string): Promise<{
  kind: BackupKind;
  databaseFile: string;
  uploadsDir: string | null;
}> {
  if (!isBackupName(name)) {
    throw new Error("Nama backup tidak valid.");
  }

  const target = path.join(backupDirectory(), name);
  const stat = await statOrNull(target);
  if (!stat) throw new Error("Backup tidak ditemukan.");

  if (stat.isDirectory()) {
    const databaseFile = path.join(target, "app.db");
    const databaseStat = await statOrNull(databaseFile);
    if (!databaseStat?.isFile()) {
      throw new Error("File database pada backup tidak ditemukan.");
    }

    const uploadsDir = path.join(target, "uploads");
    const uploadsStat = await statOrNull(uploadsDir);
    if (!uploadsStat?.isDirectory()) {
      throw new Error("Folder gambar pada backup tidak ditemukan.");
    }

    return { kind: "full", databaseFile, uploadsDir };
  }

  if (stat.isFile() && name.toLowerCase().endsWith(".db")) {
    return { kind: "database", databaseFile: target, uploadsDir: null };
  }

  throw new Error("Berkas backup tidak valid.");
}

export async function listBackups(): Promise<BackupEntry[]> {
  const root = backupDirectory();
  let entries;
  try {
    entries = await fs.readdir(root, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  const backups: BackupEntry[] = [];

  for (const entry of entries) {
    if (entry.isDirectory() && isBackupName(entry.name)) {
      const dir = path.join(root, entry.name);
      const databaseStat = await statOrNull(path.join(dir, "app.db"));
      if (!databaseStat?.isFile()) continue;

      const uploads = await storedUploadFiles(path.join(dir, "uploads"));
      const uploadBytes = uploads.reduce((total, file) => total + file.size, 0);
      const manifest = await readManifest(dir);
      const dirStat = await statOrNull(dir);
      const createdAt = manifest?.createdAt ?? dirStat?.mtimeMs ?? databaseStat.mtimeMs;

      backups.push({
        name: entry.name,
        kind: "full",
        createdAt,
        databaseBytes: databaseStat.size,
        uploadFiles: uploads.length,
        uploadBytes,
        sizeBytes: databaseStat.size + uploadBytes,
      });
      continue;
    }

    if (entry.isFile() && entry.name.toLowerCase().endsWith(".db")) {
      const stat = await statOrNull(path.join(root, entry.name));
      if (!stat) continue;
      backups.push({
        name: entry.name,
        kind: "database",
        createdAt: stat.mtimeMs,
        databaseBytes: stat.size,
        uploadFiles: 0,
        uploadBytes: 0,
        sizeBytes: stat.size,
      });
    }
  }

  return backups.sort(
    (a, b) => b.createdAt - a.createdAt || b.name.localeCompare(a.name),
  );
}

async function withOperationLock<T>(task: () => Promise<T>): Promise<T> {
  if (operationInProgress) {
    throw new Error("Operasi backup atau restore lain sedang berjalan.");
  }
  operationInProgress = true;
  try {
    return await task();
  } finally {
    operationInProgress = false;
  }
}

async function pruneBackups() {
  const backups = await listBackups();
  for (const backup of backups.slice(BACKUP_LIMIT)) {
    await fs
      .rm(path.join(backupDirectory(), backup.name), {
        recursive: true,
        force: true,
      })
      .catch((error) => {
        console.error("Gagal menghapus backup lama", backup.name, error);
      });
  }
}

export async function createBackup(): Promise<BackupEntry> {
  return withOperationLock(async () => {
    const root = await ensureBackupDirectory();

    const createdAt = Date.now();
    const name = `app-${new Date(createdAt).toISOString().replace(/[:.]/g, "-")}`;
    const target = path.join(root, name);
    const databaseTarget = path.join(target, "app.db");
    const uploadsTarget = path.join(target, "uploads");

    await fs.mkdir(target, { recursive: false });

    try {
      db.$client.prepare("VACUUM INTO ?").run(databaseTarget);

      await fs.mkdir(uploadsTarget, { recursive: true });
      const uploads = await storedUploadFiles(uploadDir());
      let uploadBytes = 0;
      for (const file of uploads) {
        await fs.copyFile(
          path.join(uploadDir(), file.name),
          path.join(uploadsTarget, file.name),
        );
        uploadBytes += file.size;
      }

      await fs.writeFile(
        path.join(target, "manifest.json"),
        JSON.stringify(
          {
            version: 1,
            createdAt,
            uploadFiles: uploads.length,
            uploadBytes,
          },
          null,
          2,
        ),
        "utf8",
      );

      const databaseStat = await fs.stat(databaseTarget);
      const entry: BackupEntry = {
        name,
        kind: "full",
        createdAt,
        databaseBytes: databaseStat.size,
        uploadFiles: uploads.length,
        uploadBytes,
        sizeBytes: databaseStat.size + uploadBytes,
      };

      await pruneBackups().catch((error) => {
        console.error("Gagal merapikan backup lama", error);
      });

      return entry;
    } catch (error) {
      await fs.rm(target, { recursive: true, force: true }).catch(() => {});
      throw error;
    }
  });
}

export async function downloadBackup(name: string): Promise<BackupDownload> {
  const source = await backupSource(name);

  if (source.kind === "database") {
    const data = await fs.readFile(source.databaseFile);
    return {
      fileName: name,
      contentType: "application/vnd.sqlite3",
      data,
    };
  }

  const database = await fs.readFile(source.databaseFile);
  const manifest = await readFileOrNull(
    path.join(backupDirectory(), name, "manifest.json"),
  );

  const uploads: { name: string; data: Uint8Array }[] = [];
  if (source.uploadsDir) {
    for (const file of await storedUploadFiles(source.uploadsDir)) {
      uploads.push({
        name: file.name,
        data: await fs.readFile(path.join(source.uploadsDir, file.name)),
      });
    }
  }

  return {
    fileName: `${name}.zip`,
    contentType: "application/zip",
    data: createBackupArchive({ database, manifest, uploads }),
  };
}

export async function deleteBackup(name: string): Promise<void> {
  return withOperationLock(async () => {
    if (!isBackupName(name)) {
      throw new Error("Nama backup tidak valid.");
    }

    const target = path.join(backupDirectory(), name);
    const stat = await statOrNull(target);
    if (!stat) throw new Error("Backup tidak ditemukan.");

    if (!stat.isDirectory() && !(stat.isFile() && name.toLowerCase().endsWith(".db"))) {
      throw new Error("Berkas backup tidak valid.");
    }

    await fs.rm(target, { recursive: true, force: true });
  });
}

function quoteIdentifier(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

function quoteLiteral(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function tablesIn(schema: "main" | "restore"): string[] {
  const rows = db.$client
    .prepare(
      `select name from ${schema}.sqlite_master
       where type = 'table'
         and name not like 'sqlite_%'
         and name <> '__drizzle_migrations'
       order by name`,
    )
    .all() as { name: string }[];
  return rows.map((row) => row.name);
}

function columnsIn(schema: "main" | "restore", table: string): string[] {
  const rows = db.$client
    .prepare(`pragma ${schema}.table_info(${quoteLiteral(table)})`)
    .all() as { name: string }[];
  return rows.map((row) => row.name);
}

function restoreDatabase(file: string) {
  const sqlite = db.$client;

  sqlite.prepare("attach database ? as restore").run(file);

  try {
    const integrity = sqlite
      .prepare("pragma restore.integrity_check")
      .all() as Record<string, string>[];
    if (!integrity.every((row) => Object.values(row)[0] === "ok")) {
      throw new Error("Berkas backup rusak dan tidak bisa dipulihkan.");
    }

    const backupTables = new Set(tablesIn("restore"));
    for (const required of REQUIRED_TABLES) {
      if (!backupTables.has(required)) {
        throw new Error("Backup bukan database Ringkasan yang valid.");
      }
    }

    const plans = tablesIn("main").map((table) => {
      if (!backupTables.has(table)) {
        return { table, copy: false };
      }
      const mainColumns = columnsIn("main", table);
      const backupColumns = columnsIn("restore", table);
      const compatible =
        mainColumns.length === backupColumns.length &&
        mainColumns.every((column, index) => column === backupColumns[index]);
      if (!compatible) {
        throw new Error(
          `Struktur tabel ${table} pada backup tidak cocok dengan versi aplikasi ini.`,
        );
      }
      return { table, copy: true };
    });

    sqlite.pragma("foreign_keys = OFF");
    try {
      sqlite.exec("BEGIN IMMEDIATE");
      try {
        for (const plan of plans) {
          sqlite.exec(`delete from main.${quoteIdentifier(plan.table)}`);
        }
        for (const plan of plans) {
          if (!plan.copy) continue;
          sqlite.exec(
            `insert into main.${quoteIdentifier(plan.table)}
             select * from restore.${quoteIdentifier(plan.table)}`,
          );
        }

        const violations = sqlite.prepare("pragma foreign_key_check").all();
        if (violations.length > 0) {
          throw new Error("Data backup tidak lolos pemeriksaan relasi.");
        }

        sqlite.exec("COMMIT");
      } catch (error) {
        try {
          sqlite.exec("ROLLBACK");
        } catch {
          // The transaction may already be closed by SQLite.
        }
        throw error;
      }
    } finally {
      sqlite.pragma("foreign_keys = ON");
    }
  } finally {
    try {
      sqlite.exec("detach database restore");
    } catch {
      // Detach fails only when ATTACH itself failed.
    }
  }
}

async function stageBackupUploads(sourceDir: string) {
  const stageDir = path.join(uploadDir(), `.restore-${randomUUID()}`);
  await fs.mkdir(stageDir, { recursive: true });

  try {
    const files = await storedUploadFiles(sourceDir);
    for (const file of files) {
      await fs.copyFile(
        path.join(sourceDir, file.name),
        path.join(stageDir, file.name),
      );
    }
    return {
      dir: stageDir,
      names: files.map((file) => file.name),
      bytes: files.reduce((total, file) => total + file.size, 0),
    };
  } catch (error) {
    await fs.rm(stageDir, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
}

async function moveFiles(names: string[], from: string, to: string) {
  const moved: string[] = [];
  try {
    for (const name of names) {
      await fs.rename(path.join(from, name), path.join(to, name));
      moved.push(name);
    }
  } catch (error) {
    for (const name of moved) {
      await fs
        .rename(path.join(to, name), path.join(from, name))
        .catch(() => {});
    }
    throw error;
  }
}

async function swapUploads(staged: {
  dir: string;
  names: string[];
  bytes: number;
}) {
  const dir = uploadDir();
  await fs.mkdir(dir, { recursive: true });

  const oldDir = path.join(dir, `.old-${randomUUID()}`);
  await fs.mkdir(oldDir, { recursive: true });

  const currentNames = await listStoredNames(dir);

  try {
    await moveFiles(currentNames, dir, oldDir);
    await moveFiles(staged.names, staged.dir, dir);
  } catch (error) {
    const oldNames = await listStoredNames(oldDir).catch(() => []);
    await moveFiles(oldNames, oldDir, dir).catch((restoreError) => {
      console.error("Gagal mengembalikan gambar lama", restoreError);
    });
    await fs.rm(oldDir, { recursive: true, force: true }).catch(() => {});
    throw error;
  }

  return { oldDir, newNames: staged.names };
}

async function finishUploadSwap(handle: { oldDir: string }) {
  await fs
    .rm(handle.oldDir, { recursive: true, force: true })
    .catch((error) => {
      console.error("Gagal menghapus gambar lama setelah restore", error);
    });
}

async function rollbackUploads(handle: { oldDir: string; newNames: string[] }) {
  const dir = uploadDir();

  for (const name of handle.newNames) {
    await fs.rm(path.join(dir, name), { force: true }).catch(() => {});
  }

  const oldNames = await listStoredNames(handle.oldDir).catch(() => []);
  await moveFiles(oldNames, handle.oldDir, dir).catch((error) => {
    console.error("Gagal mengembalikan gambar lama", error);
  });

  await fs.rm(handle.oldDir, { recursive: true, force: true }).catch(() => {});
}

async function performRestore(source: {
  name: string;
  kind: BackupKind;
  databaseFile: string;
  uploadsDir: string | null;
}): Promise<RestoreResult> {
  const staged = source.uploadsDir
    ? await stageBackupUploads(source.uploadsDir)
    : null;
  let uploadHandle: { oldDir: string; newNames: string[] } | null = null;

  try {
    uploadHandle = staged ? await swapUploads(staged) : null;
    restoreDatabase(source.databaseFile);
  } catch (error) {
    if (uploadHandle) await rollbackUploads(uploadHandle);
    throw error;
  } finally {
    if (staged) {
      await fs.rm(staged.dir, { recursive: true, force: true }).catch(() => {});
    }
  }

  if (uploadHandle) await finishUploadSwap(uploadHandle);

  return {
    name: source.name,
    kind: source.kind,
    uploadsRestored: Boolean(staged),
    uploadFiles: staged?.names.length ?? 0,
  };
}

export async function restoreBackup(name: string): Promise<RestoreResult> {
  return withOperationLock(async () => {
    const source = await backupSource(name);
    return performRestore({ name, ...source });
  });
}

export async function restoreUploadedBackup(
  fileName: string,
  data: Uint8Array,
): Promise<RestoreResult> {
  return withOperationLock(async () => {
    const displayName =
      path.basename(fileName.replaceAll("\\", "/")) || "berkas backup";
    const lower = displayName.toLowerCase();
    if (!lower.endsWith(".db") && !lower.endsWith(".zip")) {
      throw new Error("Format berkas harus .db atau .zip.");
    }

    const root = await ensureBackupDirectory();
    const tempDir = path.join(root, `.upload-${randomUUID()}`);
    await fs.mkdir(tempDir, { recursive: false });

    try {
      const databaseFile = path.join(tempDir, "app.db");

      if (lower.endsWith(".db")) {
        await fs.writeFile(databaseFile, data);
        return await performRestore({
          name: displayName,
          kind: "database",
          databaseFile,
          uploadsDir: null,
        });
      }

      const parsed = parseBackupArchive(data);
      await fs.writeFile(databaseFile, parsed.database);

      let uploadsDir: string | null = null;
      if (parsed.hasUploads) {
        uploadsDir = path.join(tempDir, "uploads");
        await fs.mkdir(uploadsDir, { recursive: true });
        for (const upload of parsed.uploads) {
          await fs.writeFile(path.join(uploadsDir, upload.name), upload.data);
        }
      }

      return await performRestore({
        name: displayName,
        kind: uploadsDir ? "full" : "database",
        databaseFile,
        uploadsDir,
      });
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    }
  });
}
