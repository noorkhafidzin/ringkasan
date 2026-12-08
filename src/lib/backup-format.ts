import { unzipSync, zipSync, type Unzipped } from "fflate";

export const MAX_UPLOAD_BYTES = 512 * 1024 * 1024;
const MAX_DATABASE_BYTES = 512 * 1024 * 1024;
const MAX_UNCOMPRESSED_BYTES = 1024 * 1024 * 1024;

const BACKUP_NAME = /^app-[A-Za-z0-9._-]+$/;
const STORED_UPLOAD_NAME = /^[a-f0-9-]+\.(png|jpg|jpeg|webp)$/;

export function isBackupName(name: string): boolean {
  return (
    BACKUP_NAME.test(name) &&
    !name.includes("..") &&
    !name.includes("/") &&
    !name.includes("\\")
  );
}

export function isStoredUploadName(name: string): boolean {
  return STORED_UPLOAD_NAME.test(name);
}

export interface BackupArchiveUpload {
  name: string;
  data: Uint8Array;
}

export interface BackupArchiveInput {
  database: Uint8Array;
  manifest: Uint8Array | null;
  uploads: BackupArchiveUpload[];
}

type ZipLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export function createBackupArchive(input: BackupArchiveInput): Uint8Array {
  const files: Record<string, Uint8Array | [Uint8Array, { level: ZipLevel }]> = {
    "app.db": [input.database, { level: 6 }],
  };

  if (input.manifest) files["manifest.json"] = input.manifest;

  // Penanda bahwa arsip memuat folder gambar, termasuk saat tidak ada gambar.
  files["uploads/.keep"] = new Uint8Array(0);

  for (const upload of input.uploads) {
    // Gambar sudah terkompresi, jadi simpan apa adanya.
    files[`uploads/${upload.name}`] = [upload.data, { level: 0 }];
  }

  return zipSync(files);
}

export interface ParsedBackupArchive {
  database: Uint8Array;
  uploads: BackupArchiveUpload[];
  hasUploads: boolean;
}

export function parseBackupArchive(data: Uint8Array): ParsedBackupArchive {
  let hasUploads = false;
  let tooLarge = false;
  let selectedBytes = 0;

  let parsed: Unzipped;
  try {
    parsed = unzipSync(data, {
      filter(file) {
        const name = file.name.replaceAll("\\", "/");

        if (name === "app.db") {
          if (file.originalSize > MAX_DATABASE_BYTES) {
            tooLarge = true;
            return false;
          }
          selectedBytes += file.originalSize;
          return selectedBytes <= MAX_UNCOMPRESSED_BYTES;
        }

        if (name.startsWith("uploads/")) {
          hasUploads = true;
          const uploadName = name.slice("uploads/".length);
          if (!isStoredUploadName(uploadName)) return false;
          selectedBytes += file.originalSize;
          if (selectedBytes > MAX_UNCOMPRESSED_BYTES) {
            tooLarge = true;
            return false;
          }
          return true;
        }

        return false;
      },
    });
  } catch {
    throw new Error("Berkas ZIP tidak valid atau rusak.");
  }

  if (tooLarge) {
    throw new Error("Isi backup terlalu besar untuk dipulihkan.");
  }

  let database: Uint8Array | null = null;
  const uploads: BackupArchiveUpload[] = [];

  for (const [rawName, fileData] of Object.entries(parsed)) {
    const name = rawName.replaceAll("\\", "/");

    if (name === "app.db") {
      database = fileData;
      continue;
    }

    if (name.startsWith("uploads/")) {
      const uploadName = name.slice("uploads/".length);
      if (isStoredUploadName(uploadName)) {
        uploads.push({ name: uploadName, data: fileData });
      }
    }
  }

  if (!database) {
    throw new Error("Berkas backup tidak berisi app.db.");
  }

  return { database, uploads, hasUploads };
}
