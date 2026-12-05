"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { userSettings, quizzes, subjects, questions, attempts } from "@/db/schema";
import { eq, desc, asc } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/auth";

async function requireAuthForAction() {
  await requireAuth();
}

export async function getUserProfile() {
  await requireAuthForAction();

  let profile = await db.query.userSettings.findFirst();
  if (!profile) {
    const [created] = await db
      .insert(userSettings)
      .values({
        id: "default",
        displayName: "Pembelajar",
        bio: "Fokus menguasai materi dan menyelesaikan target latihan.",
        studyTarget: "Target 80% passing grade pada setiap set latihan",
      })
      .returning();
    profile = created;
  }

  return {
    displayName: profile.displayName,
    bio: profile.bio,
    studyTarget: profile.studyTarget,
    hasCustomPassword: Boolean(profile.passwordHash),
  };
}

export async function updateProfile(formData: FormData) {
  await requireAuthForAction();

  const displayName = String(formData.get("displayName") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const studyTarget = String(formData.get("studyTarget") ?? "").trim();

  if (!displayName || displayName.length < 2) {
    return { error: "Nama tampilan minimal 2 karakter." };
  }

  const existing = await db.query.userSettings.findFirst();
  if (existing) {
    await db
      .update(userSettings)
      .set({
        displayName,
        bio: bio || "Fokus menguasai materi dan menyelesaikan target latihan.",
        studyTarget: studyTarget || "Target 80% passing grade pada setiap set latihan",
        updatedAt: new Date(),
      })
      .where(eq(userSettings.id, existing.id));
  } else {
    await db.insert(userSettings).values({
      id: "default",
      displayName,
      bio,
      studyTarget,
    });
  }

  revalidatePath("/profile");
  return { success: true };
}

export async function changePassword(formData: FormData) {
  await requireAuthForAction();

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword) {
    return { error: "Masukkan password saat ini." };
  }

  const profile = await db.query.userSettings.findFirst();
  if (!verifyPassword(currentPassword, profile?.passwordHash)) {
    return { error: "Password saat ini salah." };
  }

  if (newPassword.length < 8) {
    return { error: "Password baru minimal 8 karakter." };
  }

  if (newPassword !== confirmPassword) {
    return { error: "Konfirmasi password baru tidak cocok." };
  }

  const newHash = hashPassword(newPassword);

  if (profile) {
    await db
      .update(userSettings)
      .set({
        passwordHash: newHash,
        updatedAt: new Date(),
      })
      .where(eq(userSettings.id, profile.id));
  } else {
    await db.insert(userSettings).values({
      id: "default",
      passwordHash: newHash,
    });
  }

  revalidatePath("/profile");
  return { success: true };
}

export async function resetQuizAttempts(quizId: string) {
  await requireAuthForAction();

  await db.delete(attempts).where(eq(attempts.quizId, quizId));

  revalidatePath("/profile");
  revalidatePath("/quizzes");
  revalidatePath(`/quiz/${quizId}`);
  return { success: true };
}

export async function resetAllQuizAttempts() {
  await requireAuthForAction();

  await db.delete(attempts);

  revalidatePath("/profile");
  revalidatePath("/quizzes");
  return { success: true };
}

export interface QuizPerformanceItem {
  id: string;
  title: string;
  subjectId: string;
  subjectName: string;
  questionCount: number;
  totalAttempts: number;
  latestScore: number | null;
  bestScore: number | null;
  latestDate: Date | null;
  status: "passed" | "failed" | "unattempted";
}

export interface PerformanceAnalysis {
  totalQuizzes: number;
  attemptedQuizzes: number;
  passedQuizzes: number;
  passRate: number;
  averageScore: number;
  totalAttempts: number;
  passingGrade: number;
  items: QuizPerformanceItem[];
}

export async function getQuizPerformanceAnalysis(): Promise<PerformanceAnalysis> {
  await requireAuthForAction();

  const [quizRows, questionRows, attemptRows] = await Promise.all([
    db
      .select({
        id: quizzes.id,
        title: quizzes.title,
        subjectId: quizzes.subjectId,
        subjectName: subjects.name,
      })
      .from(quizzes)
      .leftJoin(subjects, eq(quizzes.subjectId, subjects.id))
      .orderBy(asc(subjects.name), asc(quizzes.position), asc(quizzes.createdAt)),
    db
      .select({
        id: questions.id,
        quizId: questions.quizId,
      })
      .from(questions),
    db
      .select()
      .from(attempts)
      .orderBy(desc(attempts.createdAt)),
  ]);

  const questionCountMap = new Map<string, number>();
  for (const q of questionRows) {
    questionCountMap.set(q.quizId, (questionCountMap.get(q.quizId) ?? 0) + 1);
  }

  const attemptsByQuiz = new Map<string, typeof attemptRows>();
  for (const att of attemptRows) {
    const list = attemptsByQuiz.get(att.quizId) ?? [];
    list.push(att);
    attemptsByQuiz.set(att.quizId, list);
  }

  const PASSING_GRADE = 80;

  const items: QuizPerformanceItem[] = quizRows.map((quiz) => {
    const quizAttempts = attemptsByQuiz.get(quiz.id) ?? [];
    const latest = quizAttempts[0] ?? null;

    let bestScore: number | null = null;
    if (quizAttempts.length > 0) {
      bestScore = Math.max(...quizAttempts.map((a) => a.score));
    }

    const latestScore = latest ? latest.score : null;
    let status: "passed" | "failed" | "unattempted" = "unattempted";
    if (latestScore !== null) {
      status = latestScore >= PASSING_GRADE ? "passed" : "failed";
    }

    return {
      id: quiz.id,
      title: quiz.title,
      subjectId: quiz.subjectId,
      subjectName: quiz.subjectName ?? "Umum",
      questionCount: questionCountMap.get(quiz.id) ?? 0,
      totalAttempts: quizAttempts.length,
      latestScore,
      bestScore,
      latestDate: latest ? latest.createdAt : null,
      status,
    };
  });

  const totalQuizzes = items.length;
  const attemptedItems = items.filter((item) => item.latestScore !== null);
  const attemptedQuizzes = attemptedItems.length;
  const passedQuizzes = items.filter((item) => item.status === "passed").length;

  // Only count sets that were actually attempted, so a subject with many
  // untouched quizzes does not drag the pass rate down.
  const passRate =
    attemptedQuizzes > 0
      ? Math.round((passedQuizzes / attemptedQuizzes) * 100)
      : 0;

  const averageScore =
    attemptedQuizzes > 0
      ? Math.round(
          attemptedItems.reduce((acc, curr) => acc + (curr.latestScore ?? 0), 0) /
            attemptedQuizzes,
        )
      : 0;

  const totalAttempts = attemptRows.length;

  return {
    totalQuizzes,
    attemptedQuizzes,
    passedQuizzes,
    passRate,
    averageScore,
    totalAttempts,
    passingGrade: PASSING_GRADE,
    items,
  };
}
