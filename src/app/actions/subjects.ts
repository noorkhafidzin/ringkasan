"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { requireAuthForAction } from "@/lib/auth";
import { eq } from "drizzle-orm";

const SubjectSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").max(100),
});

export async function createSubject(formData: FormData) {
  await requireAuthForAction();
  const parsed = SubjectSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  await db.insert(subjects).values({ name: parsed.data.name });
  revalidatePath("/");
  return { success: true };
}

export async function updateSubject(id: string, formData: FormData) {
  await requireAuthForAction();
  const parsed = SubjectSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  await db.update(subjects).set({ name: parsed.data.name }).where(eq(subjects.id, id));
  revalidatePath("/");
  revalidatePath(`/s/${id}`);
  return { success: true };
}

export async function deleteSubject(id: string) {
  await requireAuthForAction();
  await db.delete(subjects).where(eq(subjects.id, id));
  revalidatePath("/");
  return { success: true };
}
