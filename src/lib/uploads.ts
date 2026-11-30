import "server-only";

import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  ALLOWED_IMAGE_MIME,
  MAX_IMAGE_BYTES,
  MAX_IMAGES_PER_SUMMARY,
  referencedImageNames,
} from "./image-tokens";

const MIME_TO_EXT = new Map([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
]);

const EXT_SET = new Set(MIME_TO_EXT.values());
const STORED_NAME = /^[a-f0-9-]+\.(png|jpg|jpeg|webp)$/;

export { MAX_IMAGE_BYTES, MAX_IMAGES_PER_SUMMARY, referencedImageNames };

export function uploadDir(): string {
  return process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.join(process.cwd(), "uploads");
}

export function isStoredName(name: string): boolean {
  return STORED_NAME.test(name);
}

export function validateImage(file: { type: string; size: number }) {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    return { ok: false as const, error: "Format harus PNG, JPG, atau WebP" };
  }
  const ext = MIME_TO_EXT.get(file.type);
  if (!ext) return { ok: false as const, error: "Format harus PNG, JPG, atau WebP" };
  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false as const, error: "Ukuran gambar maksimal 2 MB" };
  }
  return { ok: true as const, ext };
}

export function newStoredName(summaryId: string, ext: string): string {
  return `${summaryId}-${randomUUID()}.${ext}`;
}

export async function saveImage(file: File, name: string): Promise<void> {
  const dir = uploadDir();
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
}

export async function deleteStoredImages(names: string[]): Promise<void> {
  const dir = uploadDir();
  await Promise.all(
    names.filter(isStoredName).map(async (name) => {
      try {
        await fs.unlink(path.join(dir, name));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }
    }),
  );
}

export function contentTypeFor(fileName: string): string | null {
  const ext = path.extname(fileName).slice(1).toLowerCase();
  if (!EXT_SET.has(ext)) return null;
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return "image/jpeg";
}
