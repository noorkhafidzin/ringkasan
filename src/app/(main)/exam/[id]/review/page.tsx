import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { examAttempts, questions } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { markdownToHtml } from "@/lib/markdown-html";
import {
  ReviewAllView,
  type ReviewQuestionItem,
} from "@/app/(main)/attempt/[id]/review/review-all-view";

export const metadata: Metadata = { title: "Pembahasan Simulasi Ujian" };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ExamReviewPage({ params }: Props) {
  const { id } = await params;

  const exam = await db.query.examAttempts.findFirst({
    where: eq(examAttempts.id, id),
  });

  if (!exam) notFound();
  if (!exam.completedAt) redirect(`/exam/${id}/play`);

  const questionRows = await db
    .select()
    .from(questions)
    .where(inArray(questions.id, exam.questionIds));

  const questionMap = new Map(questionRows.map((question) => [question.id, question]));
  const orderedQuestions = exam.questionIds
    .map((questionId) => questionMap.get(questionId))
    .filter((question): question is NonNullable<typeof question> => Boolean(question));

  if (orderedQuestions.length === 0) redirect(`/exam/${id}`);

  const answerMap = exam.answers as Record<string, number | null>;

  const items: ReviewQuestionItem[] = await Promise.all(
    orderedQuestions.map(async (question, index) => ({
      no: index + 1,
      id: question.id,
      bodyHtml: await markdownToHtml(question.body),
      optionsHtml: await Promise.all(
        (question.options as string[]).map((option) => markdownToHtml(option, { inline: true })),
      ),
      answerIndex: question.answerIndex,
      userAnswer: answerMap[question.id] ?? null,
      explanationHtml: await markdownToHtml(question.explanation ?? ""),
    })),
  );

  return (
    <ReviewAllView
      attemptId={id}
      backHref={`/exam/${id}`}
      quizTitle="Pembahasan Simulasi Ujian"
      score={exam.score}
      items={items}
    />
  );
}
