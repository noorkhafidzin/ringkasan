import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { restoreUploadedBackup } from "@/lib/backup";
import { MAX_UPLOAD_BYTES } from "@/lib/backup-format";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Berkas backup gagal dibaca." },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Pilih berkas backup terlebih dahulu." },
      { status: 400 },
    );
  }

  if (file.size === 0) {
    return NextResponse.json(
      { error: "Berkas backup kosong." },
      { status: 400 },
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Ukuran berkas backup terlalu besar." },
      { status: 413 },
    );
  }

  const lower = file.name.toLowerCase();
  if (!lower.endsWith(".db") && !lower.endsWith(".zip")) {
    return NextResponse.json(
      { error: "Format berkas harus .db atau .zip." },
      { status: 400 },
    );
  }

  try {
    const data = new Uint8Array(await file.arrayBuffer());
    const result = await restoreUploadedBackup(file.name, data);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    console.error("Gagal memulihkan berkas backup", error);
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Berkas backup gagal dipulihkan.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
