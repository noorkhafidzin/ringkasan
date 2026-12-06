"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { examAttempts, questions, quizzes } from "@/db/schema";
import { requireAuthForAction } from "@/lib/auth";
import { and, desc, eq, inArray, isNotNull } from "drizzle-orm";
import { selectExamQuestions } from "@/lib/exam";

const ExamConfigSchema = z.object({
  questionCount: z.union([z.literal(30), z.literal(35), z.literal(45), z.literal(50)]),
  durationMinutes: z.union([z.literal(60), z.literal(90), z.literal(120)]),
  quizIds: z.array(z.string().uuid()).min(1),
});

export async function startExam(formData: FormData) {
  await requireAuthForAction();

  const parsed = ExamConfigSchema.safeParse({
    questionCount: Number(formData.get("questionCount")),
    durationMinutes: Number(formData.get("durationMinutes")),
    quizIds: formData.getAll("quizIds").map(String),
  });

  if (!parsed.success) {
    return { error: "Konfigurasi ujian tidak valid." };
  }

  const quizIds = Array.from(new Set(parsed.data.quizIds));

  const existingQuizzes = await db
    .select({ id: quizzes.id, subjectId: quizzes.subjectId })
    .from(quizzes)
    .where(inArray(quizzes.id, quizIds));

  if (existingQuizzes.length !== quizIds.length) {
    return { error: "Sebagian latihan yang dipilih tidak ditemukan." };
  }

  const subjectIds = new Set(existingQuizzes.map((quiz) => quiz.subjectId));
  if (subjectIds.size !== 1) {
    return { error: "Satu simulasi ujian hanya boleh memakai latihan dari satu mata kuliah." };
  }

  const candidates = await db
    .select({ id: questions.id, quizId: questions.quizId })
    .from(questions)
    .where(inArray(questions.quizId, quizIds));

  const selection = selectExamQuestions(candidates, quizIds, parsed.data.questionCount);

  if (!selection.ok) {
    return {
      error: `Latihan terpilih hanya menyediakan ${selection.available} soal. Pilih lebih banyak latihan atau kurangi jumlah soal ujian.`,
    };
  }

  const [row] = await db
    .insert(examAttempts)
    .values({
      quizIds,
      questionIds: selection.questionIds,
      durationMinutes: parsed.data.durationMinutes,
      answers: {},
      score: 0,
      correctCount: 0,
      totalQuestions: parsed.data.questionCount,
      startedAt: new Date(),
    })
    .returning({ id: examAttempts.id });

  revalidatePath("/exam");
  redirect(`/exam/${row!.id}/play`);
}

export async function submitExam(examId: string, formData: FormData) {
  await requireAuthForAction();

  const exam = await db.query.examAttempts.findFirst({
    where: eq(examAttempts.id, examId),
  });

  if (!exam) return { error: "Sesi ujian tidak ditemukan." };
  if (exam.completedAt) redirect(`/exam/${examId}`);

  const questionRows = await db
    .select()
    .from(questions)
    .where(inArray(questions.id, exam.questionIds));

  const questionMap = new Map(questionRows.map((question) => [question.id, question]));

  const answers: Record<string, number | null> = {};
  let correctCount = 0;

  for (const questionId of exam.questionIds) {
    const question = questionMap.get(questionId);
    if (!question) {
      answers[questionId] = null;
      continue;
    }

    const raw = formData.get(`answer_${questionId}`);
    const parsed = typeof raw === "string" && raw !== "" ? Number(raw) : null;
    const answer =
      parsed !== null && Number.isInteger(parsed) && parsed >= 0 && parsed < question.options.length
        ? parsed
        : null;

    answers[questionId] = answer;
    if (answer !== null && answer === question.answerIndex) correctCount++;
  }

  const total = Math.max(exam.totalQuestions, 1);
  const score = Math.round((correctCount / total) * 100);

  await db
    .update(examAttempts)
    .set({
      answers,
      score,
      correctCount,
      completedAt: new Date(),
    })
    .where(eq(examAttempts.id, examId));

  revalidatePath("/profile");
  revalidatePath("/exam");
  redirect(`/exam/${examId}`);
}

export interface ExamHistoryItem {
  id: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationMinutes: number;
  completedAt: Date;
  quizCount: number;
  quizTitles: string[];
}

export interface ExamPerformance {
  totalExams: number;
  averageScore: number;
  bestScore: number | null;
  items: ExamHistoryItem[];
}

export async function getExamPerformance(): Promise<ExamPerformance> {
  await requireAuthForAction();

  const rows = await db
    .select()
    .from(examAttempts)
    .where(isNotNull(examAttempts.completedAt))
    .orderBy(desc(examAttempts.completedAt));

  const quizIds = Array.from(new Set(rows.flatMap((row) => row.quizIds)));

  const quizRows =
    quizIds.length > 0
      ? await db
          .select({ id: quizzes.id, title: quizzes.title })
          .from(quizzes)
          .where(inArray(quizzes.id, quizIds))
      : [];

  const quizTitleMap = new Map(quizRows.map((quiz) => [quiz.id, quiz.title]));

  const items: ExamHistoryItem[] = rows.map((row) => ({
    id: row.id,
    score: row.score,
    correctCount: row.correctCount,
    totalQuestions: row.totalQuestions,
    durationMinutes: row.durationMinutes,
    completedAt: row.completedAt!,
    quizCount: row.quizIds.length,
    quizTitles: row.quizIds
      .map((quizId) => quizTitleMap.get(quizId))
      .filter((title): title is string => Boolean(title)),
  }));

  const totalExams = items.length;
  const averageScore =
    totalExams > 0
      ? Math.round(items.reduce((sum, item) => sum + item.score, 0) / totalExams)
      : 0;
  const bestScore = totalExams > 0 ? Math.max(...items.map((item) => item.score)) : null;

  return {
    totalExams,
    averageScore,
    bestScore,
    items,
  };
}

export async function deleteExamAttempt(examId: string) {
  await requireAuthForAction();

  await db
    .delete(examAttempts)
    .where(and(eq(examAttempts.id, examId), isNotNull(examAttempts.completedAt)));

  revalidatePath("/profile");
  revalidatePath("/exam");
  return { success: true };
}

export async function deleteAllExamAttempts() {
  await requireAuthForAction();

  await db.delete(examAttempts).where(isNotNull(examAttempts.completedAt));

  revalidatePath("/profile");
  revalidatePath("/exam");
  return { success: true };
}
