import "server-only";

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "./session-config";

export { SESSION_COOKIE };

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 hari

let warnedAboutDevSecret = false;

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET wajib diatur (minimal 16 karakter) di produksi.",
    );
  }

  if (!warnedAboutDevSecret) {
    warnedAboutDevSecret = true;
    console.warn(
      "[ringkasan] SESSION_SECRET belum diatur, memakai kunci pengembangan.",
    );
  }
  return "ringkasan-development-secret-jangan-dipakai-di-produksi";
}

/** Sign payload using HMAC-SHA256, returning base64url string. */
function sign(payload: string): string {
  return crypto
    .createHmac("sha256", sessionSecret())
    .update(payload)
    .digest("base64url");
}

function createToken(): string {
  // payload is base64url-encoded JSON (same encoding Web Crypto atob handles)
  const payloadJson = JSON.stringify({ v: 1, exp: Date.now() + SESSION_TTL_MS });
  const payload = Buffer.from(payloadJson).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string | null | undefined): boolean {
  if (!token) return false;

  const separator = token.lastIndexOf(".");
  if (separator <= 0) return false;

  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const expected = sign(payload);

  if (signature.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return false;
  }

  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { v?: number; exp?: number };
    return data.v === 1 && typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(password: string, customHash?: string | null): boolean {
  const stored = customHash || process.env.AUTH_PASSWORD_HASH;
  if (!stored) return false;

  const normalized = stored.replace(/\\\$/g, "$");
  const [scheme, saltHex, hashHex] = normalized.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;

  try {
    const salt = Buffer.from(saltHex, "hex");
    const expected = Buffer.from(hashHex, "hex");
    const actual = crypto.scryptSync(password, salt, expected.length, {
      N: 16384,
      r: 8,
      p: 1,
    });
    return (
      expected.length === actual.length &&
      crypto.timingSafeEqual(expected, actual)
    );
  } catch {
    return false;
  }
}

export async function startSession(): Promise<void> {
  const store = await cookies();
  const secure =
    process.env.SESSION_COOKIE_SECURE === undefined
      ? process.env.NODE_ENV === "production"
      : process.env.SESSION_COOKIE_SECURE === "true";
  store.set(SESSION_COOKIE, createToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifyToken(store.get(SESSION_COOKIE)?.value);
}

export async function requireAuth(nextPath?: string): Promise<void> {
  if (await isAuthenticated()) return;
  const suffix = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
  redirect(`/login${suffix}`);
}

export async function requireAuthForAction(): Promise<void> {
  await requireAuth();
}

/* -------------------------------------------------------------------------- */
/* Pembatasan percobaan login (in-memory, cukup untuk satu pengguna)          */
/* -------------------------------------------------------------------------- */

type FailureBucket = { count: number; resetAt: number };

const MAX_FAILURES = 8;
const WINDOW_MS = 10 * 60 * 1000;
const failures = new Map<string, FailureBucket>();

export function isLoginRateLimited(key: string): boolean {
  const bucket = failures.get(key);
  if (!bucket) return false;
  if (bucket.resetAt < Date.now()) {
    failures.delete(key);
    return false;
  }
  return bucket.count >= MAX_FAILURES;
}

export function recordLoginFailure(key: string): void {
  const now = Date.now();
  const bucket = failures.get(key);
  if (!bucket || bucket.resetAt < now) {
    failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  bucket.count += 1;
}

export function clearLoginFailures(key: string): void {
  failures.delete(key);
}
