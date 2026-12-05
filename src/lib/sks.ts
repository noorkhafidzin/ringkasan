import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { questions, quizzes } from "@/db/schema";
import type { Question } from "@/db/schema";

export interface SksQuiz {
  id: string;
  title: string;
  questions: Question[];
}

/**
 * Every quiz in a subject, in the same order the subject page shows them,
 * with its questions in their saved order. Quizzes without questions are
 * skipped so the cram sheet never shows empty sections.
 */
export async function getSksQuizzes(subjectId: string): Promise<SksQuiz[]> {
  const quizList = await db
    .select({ id: quizzes.id, title: quizzes.title })
    .from(quizzes)
    .where(eq(quizzes.subjectId, subjectId))
    .orderBy(asc(quizzes.position), asc(quizzes.createdAt));

  if (quizList.length === 0) return [];

  const rows = await db
    .select()
    .from(questions)
    .where(inArray(questions.quizId, quizList.map((quiz) => quiz.id)))
    .orderBy(asc(questions.position));

  const byQuiz = new Map<string, Question[]>();
  for (const question of rows) {
    const list = byQuiz.get(question.quizId);
    if (list) list.push(question);
    else byQuiz.set(question.quizId, [question]);
  }

  return quizList
    .map((quiz) => ({ ...quiz, questions: byQuiz.get(quiz.id) ?? [] }))
    .filter((quiz) => quiz.questions.length > 0);
}
