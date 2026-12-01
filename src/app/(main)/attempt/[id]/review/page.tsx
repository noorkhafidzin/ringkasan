import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { attempts, questions, quizzes } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { ReviewAllView, type ReviewQuestionItem } from "./review-all-view";
import { markdownToHtml } from "@/lib/markdown-html";

export const metadata: Metadata = { title: "Pembahasan Lengkap" };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function FullReviewPage({ params }: Props) {
  const { id } = await params;

  const attempt = await db.query.attempts.findFirst({ where: eq(attempts.id, id) });
  if (!attempt) notFound();

  const quiz = await db.query.quizzes.findFirst({ where: eq(quizzes.id, attempt.quizId) });

  const rawQuestionList = await db
    .select()
    .from(questions)
    .where(eq(questions.quizId, attempt.quizId))
    .orderBy(asc(questions.position));

  let questionList = rawQuestionList;
  if (attempt.questionOrder && Array.isArray(attempt.questionOrder) && attempt.questionOrder.length > 0) {
    const orderMap = new Map((attempt.questionOrder as string[]).map((qid, idx) => [qid, idx]));
    questionList = [...rawQuestionList].sort((a, b) => {
      const posA = orderMap.has(a.id) ? orderMap.get(a.id)! : 9999;
      const posB = orderMap.has(b.id) ? orderMap.get(b.id)! : 9999;
      return posA - posB;
    });
  }

  const ansMap = (attempt.answers as Record<string, number | null>) ?? {};

  const items: ReviewQuestionItem[] = await Promise.all(
    questionList.map(async (q, idx) => ({
      no: idx + 1,
      id: q.id,
      bodyHtml: await markdownToHtml(q.body),
      optionsHtml: await Promise.all(
        (q.options as string[]).map((opt) => markdownToHtml(opt, { inline: true })),
      ),
      answerIndex: q.answerIndex,
      userAnswer: ansMap[q.id] ?? null,
      explanationHtml: await markdownToHtml(q.explanation ?? ""),
    })),
  );

  return (
    <ReviewAllView
      attemptId={id}
      quizTitle={quiz?.title ?? "Pembahasan Latihan"}
      score={attempt.score}
      items={items}
    />
  );
}
