#!/usr/bin/env node
/**
 * Membuat hash password untuk AUTH_PASSWORD_HASH di .env.local.
 *
 * Pemakaian:
 *   npm run hash-password -- "password-rahasia"
 *
 * Salin output ke .env.local:
 *   AUTH_PASSWORD_HASH="<output>"
 *
 * PENTING: Simpan nilai dalam tanda kutip ganda di .env.local, dan
 * tanda $ sudah di-escape menjadi \$ agar dotenv tidak salah parsing.
 */
import crypto from "node:crypto";

const password = process.argv[2];
if (!password) {
  console.error('Pemakaian: npm run hash-password -- "password-rahasia"');
  process.exit(1);
}

const salt = crypto.randomBytes(16);
const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
const raw = `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
// Escape $ for dotenv so Next.js doesn't interpolate variable references
const escaped = raw.replaceAll("$", "\\$");
console.log(escaped);
console.log("\nSimpan ke .env.local:");
console.log(`AUTH_PASSWORD_HASH="${escaped}"`);
