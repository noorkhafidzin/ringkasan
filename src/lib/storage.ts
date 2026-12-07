import "server-only";

import fs from "node:fs/promises";
import path from "node:path";
import { count, isNotNull, isNull } from "drizzle-orm";
import { db } from "@/db";
import {
  attempts,
  examAttempts,
  questions,
  quizzes,
  subjects,
  summaries,
} from "@/db/schema";
import { referencedImageNames } from "./image-tokens";
import { deleteStoredImages, isStoredName, uploadDir } from "./uploads";

export interface StorageFileInfo {
  name: string;
  size: number;
  modifiedAt: number;
}

export interface MissingImageReference {
  name: string;
  summaryId: string;
  summaryTitle: string;
}

export interface StorageOverview {
  database: {
    path: string;
    mainBytes: number;
    walBytes: number;
    shmBytes: number;
    totalBytes: number;
  };
  uploads: {
    dir: string;
    totalFiles: number;
    totalBytes: number;
    referencedFiles: number;
    referencedBytes: number;
    orphanFiles: StorageFileInfo[];
    orphanBytes: number;
    missingReferences: MissingImageReference[];
  };
  content: {
    subjects: number;
    summaries: number;
    quizzes: number;
    questions: number;
    practiceAttempts: number;
    examAttempts: number;
    examInProgress: number;
    summaryTextBytes: number;
  };
  backups: {
    dir: string;
    count: number;
    totalBytes: number;
    latest: StorageFileInfo | null;
  };
  disk: { totalBytes: number; freeBytes: number } | null;
}

function resolveRuntimePath(value: string | undefined, fallback: string): string {
  return path.resolve(value ?? fallback);
}

function databaseFile(): string {
  return resolveRuntimePath(
    process.env.DATABASE_PATH,
    path.join(process.cwd(), "data", "app.db"),
  );
}

function backupDir(): string {
  return resolveRuntimePath(
    process.env.BACKUP_DIR,
    path.join(process.cwd(), "backups"),
  );
}

function displayPath(target: string): string {
  const relative = path.relative(process.cwd(), target);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
    return target;
  }
  return relative.split(path.sep).join("/");
}

async function fileSize(file: string): Promise<number> {
  try {
    return (await fs.stat(file)).size;
  } catch {
    return 0;
  }
}

async function listFiles(
  dir: string,
  accept: (name: string) => boolean,
): Promise<StorageFileInfo[]> {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }

  const files: StorageFileInfo[] = [];
  for (const entry of entries) {
    if (!entry.isFile() || !accept(entry.name)) continue;
    try {
      const stat = await fs.stat(path.join(dir, entry.name));
      files.push({
        name: entry.name,
        size: stat.size,
        modifiedAt: stat.mtimeMs,
      });
    } catch {
      // The file can disappear between readdir and stat.
    }
  }
  return files;
}

async function summaryReferences() {
  const rows = await db
    .select({
      id: summaries.id,
      title: summaries.title,
      content: summaries.content,
    })
    .from(summaries);

  const byName = new Map<string, { summaryId: string; summaryTitle: string }>();
  let textBytes = 0;

  for (const row of rows) {
    textBytes += Buffer.byteLength(row.content, "utf8");
    for (const name of referencedImageNames(row.content)) {
      if (!byName.has(name)) {
        byName.set(name, { summaryId: row.id, summaryTitle: row.title });
      }
    }
  }

  return { total: rows.length, byName, textBytes };
}

export async function getStorageOverview(): Promise<StorageOverview> {
  const dbFile = databaseFile();
  const uploadsDirectory = uploadDir();
  const backupsDirectory = backupDir();

  const [
    references,
    subjectRows,
    quizRows,
    questionRows,
    attemptRows,
    examDoneRows,
    examOpenRows,
    uploadFiles,
    backupFiles,
    mainBytes,
    walBytes,
    shmBytes,
  ] = await Promise.all([
    summaryReferences(),
    db.select({ value: count() }).from(subjects),
    db.select({ value: count() }).from(quizzes),
    db.select({ value: count() }).from(questions),
    db.select({ value: count() }).from(attempts),
    db
      .select({ value: count() })
      .from(examAttempts)
      .where(isNotNull(examAttempts.completedAt)),
    db
      .select({ value: count() })
      .from(examAttempts)
      .where(isNull(examAttempts.completedAt)),
    listFiles(uploadsDirectory, isStoredName),
    listFiles(backupsDirectory, (name) => name.toLowerCase().endsWith(".db")),
    fileSize(dbFile),
    fileSize(`${dbFile}-wal`),
    fileSize(`${dbFile}-shm`),
  ]);

  let disk: StorageOverview["disk"] = null;
  try {
    const stats = await fs.statfs(process.cwd());
    disk = {
      totalBytes: stats.blocks * stats.bsize,
      freeBytes: stats.bavail * stats.bsize,
    };
  } catch {
    disk = null;
  }

  const uploadedNames = new Set(uploadFiles.map((file) => file.name));
  const referenced = uploadFiles.filter((file) => references.byName.has(file.name));
  const orphanFiles = uploadFiles
    .filter((file) => !references.byName.has(file.name))
    .sort((a, b) => b.size - a.size);
  const missingReferences = [...references.byName.entries()]
    .filter(([name]) => !uploadedNames.has(name))
    .map(([name, owner]) => ({ name, ...owner }))
    .sort((a, b) => a.summaryTitle.localeCompare(b.summaryTitle));
  const sortedBackups = [...backupFiles].sort((a, b) => b.modifiedAt - a.modifiedAt);

  return {
    database: {
      path: displayPath(dbFile),
      mainBytes,
      walBytes,
      shmBytes,
      totalBytes: mainBytes + walBytes + shmBytes,
    },
    uploads: {
      dir: displayPath(uploadsDirectory),
      totalFiles: uploadFiles.length,
      totalBytes: uploadFiles.reduce((total, file) => total + file.size, 0),
      referencedFiles: referenced.length,
      referencedBytes: referenced.reduce((total, file) => total + file.size, 0),
      orphanFiles,
      orphanBytes: orphanFiles.reduce((total, file) => total + file.size, 0),
      missingReferences,
    },
    content: {
      subjects: Number(subjectRows[0]?.value ?? 0),
      summaries: references.total,
      quizzes: Number(quizRows[0]?.value ?? 0),
      questions: Number(questionRows[0]?.value ?? 0),
      practiceAttempts: Number(attemptRows[0]?.value ?? 0),
      examAttempts: Number(examDoneRows[0]?.value ?? 0),
      examInProgress: Number(examOpenRows[0]?.value ?? 0),
      summaryTextBytes: references.textBytes,
    },
    backups: {
      dir: displayPath(backupsDirectory),
      count: backupFiles.length,
      totalBytes: backupFiles.reduce((total, file) => total + file.size, 0),
      latest: sortedBackups[0] ?? null,
    },
    disk,
  };
}

export async function deleteOrphanUploads(): Promise<{
  deleted: number;
  freedBytes: number;
}> {
  const [references, uploadFiles] = await Promise.all([
    summaryReferences(),
    listFiles(uploadDir(), isStoredName),
  ]);

  const orphans = uploadFiles.filter((file) => !references.byName.has(file.name));
  await deleteStoredImages(orphans.map((file) => file.name));

  return {
    deleted: orphans.length,
    freedBytes: orphans.reduce((total, file) => total + file.size, 0),
  };
}
