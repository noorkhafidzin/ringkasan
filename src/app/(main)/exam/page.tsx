import type { Metadata } from "next";
import { db } from "@/db";
import { questions, quizzes, subjects } from "@/db/schema";
import { asc, count, eq } from "drizzle-orm";
import { ExamSetupView, type ExamQuizOption } from "./exam-setup-view";

export const metadata: Metadata = {
  title: "Simulasi Ujian",
  description: "Susun simulasi ujian dari beberapa set latihan dengan jumlah soal dan waktu pilihan.",
};

export default async function ExamPage() {
  const [quizRows, countRows] = await Promise.all([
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
      .select({ quizId: questions.quizId, total: count() })
      .from(questions)
      .groupBy(questions.quizId),
  ]);

  const countMap = new Map(countRows.map((row) => [row.quizId, Number(row.total)]));

  const quizOptions: ExamQuizOption[] = quizRows
    .map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      subjectId: quiz.subjectId,
      subjectName: quiz.subjectName ?? "Umum",
      questionCount: countMap.get(quiz.id) ?? 0,
    }))
    .filter((quiz) => quiz.questionCount > 0);

  return <ExamSetupView quizzes={quizOptions} />;
}
