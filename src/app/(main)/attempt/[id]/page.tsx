import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { attempts, quizzes, questions } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle2, XCircle, MinusCircle, MessageSquare } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/markdown/renderer";

export const metadata: Metadata = { title: "Hasil Latihan" };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AttemptPage({ params }: Props) {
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

  const ans = attempt.answers as Record<string, number | null>;

  const correctCount = questionList.filter(
    (q) => ans[q.id] != null && ans[q.id] === q.answerIndex,
  ).length;
  const wrongCount = questionList.filter(
    (q) => ans[q.id] != null && ans[q.id] !== q.answerIndex,
  ).length;
  const emptyCount = questionList.filter((q) => ans[q.id] == null).length;

  return (
    <>
      <TopBar
        title="Hasil Latihan"
        contentClassName="max-w-lg md:max-w-2xl"
        left={
          <Link href={`/quiz/${attempt.quizId}`}>
            <Button variant="ghost" size="icon-sm" aria-label="Kembali">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
      />

      <div className="mx-auto max-w-lg p-4 flex flex-col gap-5 pb-10 md:max-w-2xl">
        {/* Score card */}
        <Card className="p-6 text-center">
          <p className="text-sm text-gray-500 mb-1 dark:text-gray-400">{quiz?.title}</p>
          <div
            className={`text-6xl font-bold mb-3 ${
              attempt.score >= 80
                ? "text-green-600 dark:text-green-400"
                : attempt.score >= 60
                ? "text-yellow-600 dark:text-yellow-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {attempt.score}
          </div>
          <p className="text-sm text-gray-400 dark:text-gray-500">{formatDate(attempt.createdAt)}</p>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-green-50 p-3 dark:bg-green-950/40">
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">{correctCount}</p>
              <p className="text-xs text-green-600 dark:text-green-400">Benar</p>
            </div>
            <div className="rounded-xl bg-red-50 p-3 dark:bg-red-950/40">
              <p className="text-2xl font-bold text-red-700 dark:text-red-300">{wrongCount}</p>
              <p className="text-xs text-red-600 dark:text-red-400">Salah</p>
            </div>
            <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
              <p className="text-2xl font-bold text-gray-700 dark:text-gray-300">{emptyCount}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Kosong</p>
            </div>
          </div>
        </Card>

        {/* Per-question summary */}
        <div className="flex flex-col gap-2">
          <h2 className="font-semibold">Daftar Soal</h2>
          {questionList.map((q, idx) => {
            const userAns = ans[q.id];
            const isCorrect = userAns != null && userAns === q.answerIndex;
            const isWrong = userAns != null && userAns !== q.answerIndex;
            const isEmpty = userAns == null;

            return (
              <Link key={q.id} href={`/attempt/${id}/review#soal-${idx + 1}`}>
                <Card className="flex items-center gap-3 p-4 hover:border-primary-200 transition-all dark:hover:border-primary-700">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                    {isCorrect && <CheckCircle2 size={22} className="text-green-500" />}
                    {isWrong && <XCircle size={22} className="text-red-500 dark:text-red-400" />}
                    {isEmpty && <MinusCircle size={22} className="text-gray-300 dark:text-gray-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">
                      <MarkdownRenderer content={q.body.slice(0, 70) + (q.body.length > 70 ? "…" : "")} inline />
                    </div>
                  </div>
                  <Badge variant={isCorrect ? "success" : isWrong ? "danger" : "secondary"} className="shrink-0">
                    #{idx + 1}
                  </Badge>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Open review */}
        {questionList.length > 0 && (
          <Link href={`/attempt/${id}/review`}>
            <Button size="lg" className="w-full gap-2">
              <MessageSquare size={18} />
              Lihat Pembahasan
            </Button>
          </Link>
        )}
      </div>
    </>
  );
}
