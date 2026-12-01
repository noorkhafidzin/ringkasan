import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { quizzes, questions } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { QuizPlayer } from "./quiz-player";
import { markdownToHtml } from "@/lib/markdown-html";

export const metadata: Metadata = { title: "Mengerjakan Latihan" };

interface Props {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ shuffle?: string }>;
}

export default async function QuizPlayPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sParams = searchParams ? await searchParams : {};
  // Default adalah acak (true), kecuali secara eksplisit dinonaktifkan (?shuffle=0 atau ?shuffle=false)
  const shuffle = sParams.shuffle !== "0" && sParams.shuffle !== "false";

  const quiz = await db.query.quizzes.findFirst({ where: eq(quizzes.id, id) });
  if (!quiz) notFound();

  const questionList = await db
    .select()
    .from(questions)
    .where(eq(questions.quizId, id))
    .orderBy(asc(questions.position));

  if (questionList.length === 0) redirect(`/quiz/${id}`);

  const preparedQuestions = await Promise.all(
    questionList.map(async (q) => ({
      id: q.id,
      bodyHtml: await markdownToHtml(q.body),
      optionsHtml: await Promise.all(
        (q.options as string[]).map((opt) => markdownToHtml(opt, { inline: true })),
      ),
    })),
  );

  return (
    <QuizPlayer
      quizId={id}
      quizTitle={quiz.title}
      shuffle={shuffle}
      questions={preparedQuestions}
    />
  );
}
