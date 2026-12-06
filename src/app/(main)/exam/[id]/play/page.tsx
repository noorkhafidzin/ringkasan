import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { examAttempts, questions } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { markdownToHtml } from "@/lib/markdown-html";
import { ExamPlayer } from "./exam-player";

export const metadata: Metadata = { title: "Mengerjakan Simulasi Ujian" };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ExamPlayPage({ params }: Props) {
  const { id } = await params;

  const exam = await db.query.examAttempts.findFirst({
    where: eq(examAttempts.id, id),
  });

  if (!exam) notFound();
  if (exam.completedAt) redirect(`/exam/${id}`);

  const questionRows = await db
    .select()
    .from(questions)
    .where(inArray(questions.id, exam.questionIds));

  const questionMap = new Map(questionRows.map((question) => [question.id, question]));
  const orderedQuestions = exam.questionIds
    .map((questionId) => questionMap.get(questionId))
    .filter((question): question is NonNullable<typeof question> => Boolean(question));

  if (orderedQuestions.length === 0) redirect(`/exam/${id}`);

  const preparedQuestions = await Promise.all(
    orderedQuestions.map(async (question) => ({
      id: question.id,
      bodyHtml: await markdownToHtml(question.body),
      optionsHtml: await Promise.all(
        (question.options as string[]).map((option) => markdownToHtml(option, { inline: true })),
      ),
    })),
  );

  const deadline = new Date(exam.startedAt).getTime() + exam.durationMinutes * 60_000;
  const remainingSeconds = Math.max(0, Math.floor((deadline - Date.now()) / 1000));

  return (
    <ExamPlayer
      examId={id}
      questions={preparedQuestions}
      initialRemainingSeconds={remainingSeconds}
      durationMinutes={exam.durationMinutes}
    />
  );
}
