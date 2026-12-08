import assert from "node:assert/strict";
import test from "node:test";
import { zipSync } from "fflate";
import {
  createBackupArchive,
  isBackupName,
  isStoredUploadName,
  parseBackupArchive,
} from "../src/lib/backup-format.ts";

const encoder = new TextEncoder();

test("createBackupArchive dan parseBackupArchive mempertahankan isi backup", () => {
  const database = encoder.encode("SQLite format 3");
  const manifest = encoder.encode('{"version":1}');
  const image = new Uint8Array([1, 2, 3, 4]);

  const archive = createBackupArchive({
    database,
    manifest,
    uploads: [{ name: "abc-123.png", data: image }],
  });
  const parsed = parseBackupArchive(archive);

  assert.deepEqual(parsed.database, database);
  assert.equal(parsed.hasUploads, true);
  assert.equal(parsed.uploads.length, 1);
  assert.equal(parsed.uploads[0].name, "abc-123.png");
  assert.deepEqual(parsed.uploads[0].data, image);
});

test("arsip tanpa gambar tetap menandai folder uploads", () => {
  const archive = createBackupArchive({
    database: encoder.encode("db"),
    manifest: null,
    uploads: [],
  });
  const parsed = parseBackupArchive(archive);

  assert.equal(parsed.hasUploads, true);
  assert.deepEqual(parsed.uploads, []);
});

test("parseBackupArchive menolak arsip tanpa app.db", () => {
  const archive = zipSync({
    "manifest.json": encoder.encode("{}"),
  });

  assert.throws(() => parseBackupArchive(archive), /tidak berisi app\.db/);
});

test("parseBackupArchive menolak berkas yang bukan ZIP", () => {
  assert.throws(
    () => parseBackupArchive(new Uint8Array([1, 2, 3, 4])),
    /ZIP tidak valid/,
  );
});

test("isBackupName hanya menerima nama backup aplikasi", () => {
  assert.equal(isBackupName("app-2026-12-08T06-20-00-813Z"), true);
  assert.equal(isBackupName("app-2026-11-30T05-45-36.db"), true);
  assert.equal(isBackupName("lain"), false);
  assert.equal(isBackupName("../app-2026"), false);
  assert.equal(isBackupName("app-2026/berkas"), false);
  assert.equal(isBackupName("app-2026\\berkas"), false);
  assert.equal(isBackupName("app-.."), false);
});

test("isStoredUploadName hanya menerima gambar yang disimpan aplikasi", () => {
  assert.equal(isStoredUploadName("abc-123.png"), true);
  assert.equal(isStoredUploadName("abc-123.webp"), true);
  assert.equal(isStoredUploadName("xyz.png"), false);
  assert.equal(isStoredUploadName("../abc.png"), false);
  assert.equal(isStoredUploadName("abc-123.exe"), false);
});
