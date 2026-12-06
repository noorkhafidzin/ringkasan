import fs from "node:fs/promises";
import path from "node:path";
import { contentTypeFor, isStoredName, uploadDir } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ file: string }> },
) {
  const { file } = await context.params;
  if (!isStoredName(file)) {
    return new Response("Not found", { status: 404 });
  }

  const contentType = contentTypeFor(file);
  if (!contentType) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await fs.readFile(path.join(uploadDir(), file));
    return new Response(data, {
      headers: {
        "Content-Type": contentType,
        // Stored names are unique per upload, so the bytes behind a URL never change.
        "Cache-Control": "private, max-age=31536000, immutable",
        "Content-Length": String(data.byteLength),
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
