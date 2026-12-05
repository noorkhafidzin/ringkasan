"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { quizzes, questions, attempts } from "@/db/schema";
import { requireAuthForAction } from "@/lib/auth";
import { eq, asc, desc, and, inArray } from "drizzle-orm";
import { parseImport } from "@/lib/import-parser";
import { calculateScore } from "@/lib/score";

const QuizSchema = z.object({
  title: z.string().min(1).max(200),
});

async function nextQuizPosition(subjectId: string) {
  const [last] = await db
    .select({ position: quizzes.position })
    .from(quizzes)
    .where(eq(quizzes.subjectId, subjectId))
    .orderBy(desc(quizzes.position))
    .limit(1);
  return (last?.position ?? -1) + 1;
}

export async function createQuiz(subjectId: string, formData: FormData) {
  await requireAuthForAction();
  const parsed = QuizSchema.safeParse({ title: formData.get("title") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  const [row] = await db
    .insert(quizzes)
    .values({ subjectId, title: parsed.data.title, position: await nextQuizPosition(subjectId) })
    .returning({ id: quizzes.id });

  revalidatePath(`/s/${subjectId}`);
  redirect(`/quiz/${row!.id}/edit`);
}

export async function updateQuiz(id: string, formData: FormData) {
  await requireAuthForAction();
  const parsed = QuizSchema.safeParse({ title: formData.get("title") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  const quiz = await db.query.quizzes.findFirst({ where: eq(quizzes.id, id) });
  if (!quiz) return { error: "Set tidak ditemukan" };

  await db.update(quizzes).set({ title: parsed.data.title }).where(eq(quizzes.id, id));
  revalidatePath(`/quiz/${id}`);
  revalidatePath(`/quiz/${id}/edit`);
  revalidatePath(`/s/${quiz.subjectId}`);
  return { success: true };
}

export async function deleteQuiz(id: string, subjectId: string) {
  await requireAuthForAction();
  await db.delete(quizzes).where(eq(quizzes.id, id));
  revalidatePath(`/s/${subjectId}`);
  redirect(`/s/${subjectId}`);
}

const QuestionSchema = z.object({
  body: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(5),
  answerIndex: z.number().int().min(0),
  explanation: z.string().default(""),
});

export async function createQuestion(quizId: string, formData: FormData) {
  await requireAuthForAction();

  const optionCount = Number(formData.get("optionCount") ?? 4);
  const opts: string[] = [];
  for (let i = 0; i < optionCount; i++) {
    opts.push(String(formData.get(`option_${i}`) ?? ""));
  }

  const parsed = QuestionSchema.safeParse({
    body: formData.get("body"),
    options: opts,
    answerIndex: Number(formData.get("answerIndex") ?? 0),
    explanation: formData.get("explanation") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  // Posisi terakhir
  const existing = await db.query.questions.findMany({
    where: eq(questions.quizId, quizId),
    columns: { position: true },
  });
  const maxPos = existing.reduce((m, q) => Math.max(m, q.position), -1);

  await db.insert(questions).values({
    quizId,
    position: maxPos + 1,
    ...parsed.data,
  });

  revalidatePath(`/quiz/${quizId}/edit`);
  return { success: true };
}

export async function updateQuestion(id: string, quizId: string, formData: FormData) {
  await requireAuthForAction();

  const optionCount = Number(formData.get("optionCount") ?? 4);
  const opts: string[] = [];
  for (let i = 0; i < optionCount; i++) {
    opts.push(String(formData.get(`option_${i}`) ?? ""));
  }

  const parsed = QuestionSchema.safeParse({
    body: formData.get("body"),
    options: opts,
    answerIndex: Number(formData.get("answerIndex") ?? 0),
    explanation: formData.get("explanation") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };
  }

  await db.update(questions).set(parsed.data).where(eq(questions.id, id));
  revalidatePath(`/quiz/${quizId}/edit`);
  return { success: true };
}

export async function deleteQuestion(id: string, quizId: string) {
  await requireAuthForAction();
  await db.delete(questions).where(eq(questions.id, id));

  // Renumber positions
  const remaining = await db.query.questions.findMany({
    where: eq(questions.quizId, quizId),
    orderBy: asc(questions.position),
  });
  for (let i = 0; i < remaining.length; i++) {
    await db
      .update(questions)
      .set({ position: i })
      .where(eq(questions.id, remaining[i]!.id));
  }

  revalidatePath(`/quiz/${quizId}/edit`);
  return { success: true };
}

export async function duplicateQuestion(id: string, quizId: string) {
  await requireAuthForAction();
  const src = await db.query.questions.findFirst({ where: eq(questions.id, id) });
  if (!src) return { error: "Soal tidak ditemukan" };

  const all = await db.query.questions.findMany({
    where: eq(questions.quizId, quizId),
    columns: { position: true },
  });
  const maxPos = all.reduce((m, q) => Math.max(m, q.position), -1);

  await db.insert(questions).values({
    quizId,
    position: maxPos + 1,
    body: src.body,
    options: src.options,
    answerIndex: src.answerIndex,
    explanation: src.explanation,
  });

  revalidatePath(`/quiz/${quizId}/edit`);
  return { success: true };
}

export async function importQuestions(quizId: string, formData: FormData) {
  await requireAuthForAction();
  let raw = String(formData.get("raw") ?? "");

  const file = formData.get("file");
  if (file && typeof file === "object" && "text" in file && typeof file.text === "function") {
    const text = await file.text();
    if (text) raw = text;
  }

  const result = parseImport(raw);

  if (result.valid.length === 0) {
    return { error: "Tidak ada soal valid yang ditemukan.", errors: result.errors };
  }

  const all = await db.query.questions.findMany({
    where: eq(questions.quizId, quizId),
    columns: { position: true },
  });
  let pos = all.reduce((m, q) => Math.max(m, q.position), -1) + 1;

  for (const q of result.valid) {
    await db.insert(questions).values({ quizId, position: pos++, ...q });
  }

  revalidatePath(`/quiz/${quizId}/edit`);
  return { success: true, imported: result.valid.length, errors: result.errors };
}

export async function createQuizWithImport(subjectId: string, formData: FormData) {
  await requireAuthForAction();

  let title = String(formData.get("title") ?? "").trim();
  let raw = String(formData.get("raw") ?? "");

  const file = formData.get("file");
  if (file && typeof file === "object" && "text" in file && typeof file.text === "function") {
    const text = await file.text();
    if (text) raw = text;
    if (!title && "name" in file && typeof file.name === "string") {
      title = file.name.replace(/\.[^/.]+$/, "");
    }
  }

  if (!title) {
    title = "Latihan Baru";
  }

  const result = parseImport(raw);
  if (result.valid.length === 0) {
    return { error: "Tidak ada soal valid yang ditemukan dalam berkas/teks.", errors: result.errors };
  }

  const [quiz] = await db
    .insert(quizzes)
    .values({ subjectId, title, position: await nextQuizPosition(subjectId) })
    .returning({ id: quizzes.id });

  for (let i = 0; i < result.valid.length; i++) {
    const q = result.valid[i];
    await db.insert(questions).values({
      quizId: quiz!.id,
      position: i,
      body: q.body,
      options: q.options,
      answerIndex: q.answerIndex,
      explanation: q.explanation,
    });
  }

  revalidatePath(`/s/${subjectId}`);
  redirect(`/quiz/${quiz!.id}`);
}

export interface QuizImportInput {
  title: string;
  raw: string;
}

export interface QuizImportFailure {
  index: number;
  title: string;
  error: string;
  errors?: Array<{ block: string; line: number; message: string }>;
}

export async function createQuizzesWithImport(
  subjectId: string,
  items: QuizImportInput[],
) {
  await requireAuthForAction();

  if (!Array.isArray(items) || items.length === 0) {
    return {
      created: 0,
      createdIndexes: [] as number[],
      failed: [{ index: 0, title: "", error: "Tidak ada berkas yang dipilih." }] as QuizImportFailure[],
    };
  }

  let nextPosition = await nextQuizPosition(subjectId);
  const createdIndexes: number[] = [];
  const failed: QuizImportFailure[] = [];

  for (let index = 0; index < items.length; index++) {
    const item = items[index];
    if (!item) continue;

    const title = (String(item.title ?? "").trim() || "Latihan Baru").slice(0, 200);
    const result = parseImport(String(item.raw ?? ""));

    if (result.valid.length === 0) {
      failed.push({
        index,
        title,
        error: "Tidak ada soal valid yang ditemukan.",
        errors: result.errors,
      });
      continue;
    }

    try {
      const [quiz] = await db
        .insert(quizzes)
        .values({ subjectId, title, position: nextPosition++ })
        .returning({ id: quizzes.id });

      await db.insert(questions).values(
        result.valid.map((q, questionIndex) => ({
          quizId: quiz!.id,
          position: questionIndex,
          body: q.body,
          options: q.options,
          answerIndex: q.answerIndex,
          explanation: q.explanation,
        })),
      );

      createdIndexes.push(index);
    } catch (error) {
      console.error("Gagal mengimpor set latihan", error);
      failed.push({ index, title, error: "Gagal menyimpan set latihan." });
    }
  }

  if (createdIndexes.length > 0) {
    revalidatePath(`/s/${subjectId}`);
    revalidatePath("/quizzes");
    revalidatePath("/profile");
  }

  return { created: createdIndexes.length, createdIndexes, failed };
}

export async function submitAttempt(quizId: string, formData: FormData) {
  await requireAuthForAction();

  const qs = await db.query.questions.findMany({
    where: eq(questions.quizId, quizId),
    orderBy: asc(questions.position),
  });

  const answers: Record<string, number | null> = {};
  for (const q of qs) {
    const val = formData.get(`answer_${q.id}`);
    answers[q.id] = val !== null ? Number(val) : null;
  }

  const score = calculateScore(qs, answers);

  const orderRaw = formData.get("question_order");
  let questionOrder: string[] | undefined;
  if (typeof orderRaw === "string" && orderRaw.trim()) {
    try {
      const parsed = JSON.parse(orderRaw);
      if (Array.isArray(parsed) && parsed.every((id) => typeof id === "string")) {
        questionOrder = parsed;
      }
    } catch {}
  }

  const [row] = await db
    .insert(attempts)
    .values({ quizId, answers, score, questionOrder })
    .returning({ id: attempts.id });

  revalidatePath(`/quiz/${quizId}`);
  redirect(`/attempt/${row!.id}`);
}

export async function reorderQuizzes(subjectId: string, quizIds: string[]) {
  await requireAuthForAction();

  for (let i = 0; i < quizIds.length; i++) {
    const id = quizIds[i];
    if (!id) continue;
    await db
      .update(quizzes)
      .set({ position: i })
      .where(and(eq(quizzes.id, id), eq(quizzes.subjectId, subjectId)));
  }

  revalidatePath(`/s/${subjectId}`);
  revalidatePath("/quizzes");
  revalidatePath("/profile");
  return { success: true };
}
