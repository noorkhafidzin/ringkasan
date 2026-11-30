import { type NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-config";

const PUBLIC_PATHS = ["/login", "/templates"];

const DEV_SECRET = "ringkasan-development-secret-jangan-dipakai-di-produksi";

function getSecret(): string {
  return process.env.SESSION_SECRET ?? DEV_SECRET;
}

/** Encode string to Uint8Array */
function enc(s: string): Uint8Array {
  return new TextEncoder().encode(s);
}

/** Import HMAC-SHA256 key from raw string */
async function importKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    enc(secret) as unknown as BufferSource,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
}

/** base64url → Uint8Array */
function fromBase64url(s: string): Uint8Array {
  const base64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function verifyToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;

  const sep = token.lastIndexOf(".");
  if (sep <= 0) return false;

  const payload = token.slice(0, sep);
  const sigB64 = token.slice(sep + 1);

  let sigBytes: Uint8Array;
  try {
    sigBytes = fromBase64url(sigB64);
  } catch {
    return false;
  }

  const key = await importKey(getSecret());
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    sigBytes as unknown as BufferSource,
    enc(payload) as unknown as BufferSource,
  );
  if (!valid) return false;

  try {
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return (json as { v?: number; exp?: number }).v === 1 &&
      typeof (json as { exp?: number }).exp === "number" &&
      (json as { exp: number }).exp > Date.now();
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!(await verifyToken(token))) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|templates).*)",
  ],
};
