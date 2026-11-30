"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { summaries } from "@/db/schema";
import { requireAuthForAction } from "@/lib/auth";
import { eq, and, desc } from "drizzle-orm";
import {
  MAX_IMAGES_PER_SUMMARY,
  hasImageToken,
  imageTokenIndices,
  replaceImageTokens,
} from "@/lib/image-tokens";
import {
  deleteStoredImages,
  newStoredName,
  referencedImageNames,
  saveImage,
  validateImage,
} from "@/lib/uploads";

const SummarySchema = z.object({
  title: z.string().min(1, "Judul wajib diisi").max(200),
  content: z.string(),
});

type PreparedImages = {
  content: string;
  written: string[];
};

function isUploadFile(value: FormDataEntryValue | null): value is File {
  return (
    typeof value === "object" &&
    value !== null &&
    "arrayBuffer" in value &&
    "size" in value &&
    "type" in value
  );
}

async function prepareImages(
  content: string,
  formData: FormData,
  summaryId: string,
): Promise<{ ok: true; data: PreparedImages } | { ok: false; error: string }> {
  const indices = imageTokenIndices(content);
  if (indices.length > MAX_IMAGES_PER_SUMMARY) {
    return { ok: false, error: `Maksimal ${MAX_IMAGES_PER_SUMMARY} gambar per ringkasan` };
  }

  const urls: string[] = [];
  const written: string[] = [];
  let failure = "";

  try {
    for (const index of indices) {
      const file = formData.get(`image_${index}`);
      if (!isUploadFile(file)) {
        failure = "Gambar tidak ditemukan, silakan sisipkan ulang";
        break;
      }

      const checked = validateImage(file);
      if (!checked.ok) {
        failure = checked.error;
        break;
      }

      const name = newStoredName(summaryId, checked.ext);
      await saveImage(file, name);
      written.push(name);
      urls[index] = `/api/uploads/${name}`;
    }

    if (!failure) {
      const nextContent = replaceImageTokens(content, urls);
      if (hasImageToken(nextContent)) {
        failure = "Gambar tidak ditemukan, silakan sisipkan ulang";
      } else {
        return { ok: true, data: { content: nextContent, written } };
      }
    }
  } catch (error) {
    console.error("Gagal menyimpan gambar ringkasan", error);
    failure = "Gagal menyimpan gambar";
  }

  await deleteStoredImages(written).catch(() => {});
  return { ok: false, error: failure || "Gagal menyimpan gambar" };
}

export async function createSummary(subjectId: string, formData: FormData) {
  await requireAuthForAction();
  const parsed = SummarySchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  const summaryId = randomUUID();
  const images = await prepareImages(parsed.data.content, formData, summaryId);
  if (!images.ok) return { error: images.error };

  const lastSummary = await db
    .select({ position: summaries.position })
    .from(summaries)
    .where(eq(summaries.subjectId, subjectId))
    .orderBy(desc(summaries.position))
    .limit(1);
  const nextPosition = (lastSummary[0]?.position ?? -1) + 1;

  try {
    await db.insert(summaries).values({
      id: summaryId,
      subjectId,
      title: parsed.data.title,
      content: images.data.content,
      position: nextPosition,
    });
  } catch (error) {
    console.error("Gagal membuat ringkasan", error);
    await deleteStoredImages(images.data.written).catch(() => {});
    return { error: "Gagal menyimpan ringkasan" };
  }

  revalidatePath(`/s/${subjectId}`);
  redirect(`/summary/${summaryId}`);
}

export async function createSummaryFromImport(subjectId: string, formData: FormData) {
  await requireAuthForAction();

  let title = String(formData.get("title") ?? "").trim();
  let content = String(formData.get("content") ?? "");

  const file = formData.get("file");
  if (file && typeof file === "object" && "text" in file && typeof file.text === "function") {
    const fileContent = await file.text();
    if (fileContent) {
      content = fileContent;
    }
    if (!title && "name" in file && typeof file.name === "string") {
      title = file.name.replace(/\.[^/.]+$/, "");
    }
  }

  // Jika judul masih kosong, cari heading # pertama dalam markdown
  if (!title) {
    const headingMatch = content.match(/^#\s+(.+)$/m);
    title = headingMatch ? headingMatch[1].trim() : "Ringkasan Baru";
  }

  const parsed = SummarySchema.safeParse({ title, content });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  const lastSummary = await db
    .select({ position: summaries.position })
    .from(summaries)
    .where(eq(summaries.subjectId, subjectId))
    .orderBy(desc(summaries.position))
    .limit(1);
  const nextPosition = (lastSummary[0]?.position ?? -1) + 1;

  const [row] = await db
    .insert(summaries)
    .values({ subjectId, ...parsed.data, position: nextPosition })
    .returning({ id: summaries.id });

  revalidatePath(`/s/${subjectId}`);
  redirect(`/summary/${row!.id}`);
}

export async function updateSummary(id: string, subjectId: string, formData: FormData) {
  await requireAuthForAction();

  const [existing] = await db
    .select({ content: summaries.content })
    .from(summaries)
    .where(eq(summaries.id, id))
    .limit(1);

  if (!existing) return { error: "Ringkasan tidak ditemukan" };

  const parsed = SummarySchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  const images = await prepareImages(parsed.data.content, formData, id);
  if (!images.ok) return { error: images.error };

  try {
    await db
      .update(summaries)
      .set({ title: parsed.data.title, content: images.data.content })
      .where(eq(summaries.id, id));
  } catch (error) {
    console.error("Gagal memperbarui ringkasan", error);
    await deleteStoredImages(images.data.written).catch(() => {});
    return { error: "Gagal menyimpan ringkasan" };
  }

  const oldNames = referencedImageNames(existing.content, id);
  const newNames = new Set(referencedImageNames(images.data.content, id));
  const removed = oldNames.filter((name) => !newNames.has(name));
  await deleteStoredImages(removed).catch((error) => {
    console.error("Gagal membersihkan gambar lama", error);
  });

  revalidatePath(`/summary/${id}`);
  revalidatePath(`/s/${subjectId}`);
  redirect(`/summary/${id}`);
}

export async function deleteSummary(id: string, subjectId: string) {
  await requireAuthForAction();

  const [existing] = await db
    .select({ content: summaries.content })
    .from(summaries)
    .where(eq(summaries.id, id))
    .limit(1);

  await db.delete(summaries).where(eq(summaries.id, id));

  if (existing) {
    await deleteStoredImages(referencedImageNames(existing.content, id)).catch((error) => {
      console.error("Gagal membersihkan gambar ringkasan", error);
    });
  }

  revalidatePath(`/s/${subjectId}`);
  redirect(`/s/${subjectId}`);
}

export async function reorderSummaries(subjectId: string, summaryIds: string[]) {
  await requireAuthForAction();

  for (let i = 0; i < summaryIds.length; i++) {
    const id = summaryIds[i];
    if (!id) continue;
    await db
      .update(summaries)
      .set({ position: i })
      .where(and(eq(summaries.id, id), eq(summaries.subjectId, subjectId)));
  }

  revalidatePath(`/s/${subjectId}`);
  return { success: true };
}
