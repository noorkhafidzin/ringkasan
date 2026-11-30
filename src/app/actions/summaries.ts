"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { summaries } from "@/db/schema";
import { requireAuthForAction } from "@/lib/auth";
import { eq } from "drizzle-orm";

const SummarySchema = z.object({
  title: z.string().min(1, "Judul wajib diisi").max(200),
  content: z.string(),
});

export async function createSummary(subjectId: string, formData: FormData) {
  await requireAuthForAction();
  const parsed = SummarySchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  const [row] = await db
    .insert(summaries)
    .values({ subjectId, ...parsed.data })
    .returning({ id: summaries.id });

  revalidatePath(`/s/${subjectId}`);
  redirect(`/summary/${row!.id}`);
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

  const [row] = await db
    .insert(summaries)
    .values({ subjectId, ...parsed.data })
    .returning({ id: summaries.id });

  revalidatePath(`/s/${subjectId}`);
  redirect(`/summary/${row!.id}`);
}

export async function updateSummary(id: string, subjectId: string, formData: FormData) {
  await requireAuthForAction();
  const parsed = SummarySchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  await db.update(summaries).set(parsed.data).where(eq(summaries.id, id));
  revalidatePath(`/summary/${id}`);
  revalidatePath(`/s/${subjectId}`);
  redirect(`/summary/${id}`);
}

export async function deleteSummary(id: string, subjectId: string) {
  await requireAuthForAction();
  await db.delete(summaries).where(eq(summaries.id, id));
  revalidatePath(`/s/${subjectId}`);
  redirect(`/s/${subjectId}`);
}
