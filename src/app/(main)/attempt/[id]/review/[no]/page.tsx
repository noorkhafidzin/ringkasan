import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { attempts, questions } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { MarkdownRenderer } from "@/components/markdown/renderer";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Pembahasan" };

interface Props {
  params: Promise<{ id: string; no: string }>;
}

const LETTERS = ["A", "B", "C", "D", "E"];

export default async function ReviewPage({ params }: Props) {
  const { id, no } = await params;
  const questionNo = parseInt(no, 10);

  const attempt = await db.query.attempts.findFirst({ where: eq(attempts.id, id) });
  if (!attempt) notFound();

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

  const total = questionList.length;
  if (questionNo < 1 || questionNo > total) notFound();

  const q = questionList[questionNo - 1]!;
  const ans = (attempt.answers as Record<string, number | null>)[q.id];
  const isCorrect = ans != null && ans === q.answerIndex;
  const isWrong = ans != null && ans !== q.answerIndex;
  const isEmpty = ans == null;

  return (
    <>
      <TopBar
        title={`Pembahasan ${questionNo}/${total}`}
        left={
          <Link href={`/attempt/${id}`}>
            <Button variant="ghost" size="icon-sm" aria-label="Kembali ke hasil">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
      />

      <div className="mx-auto max-w-lg p-4 flex flex-col gap-5 pb-24">
        {/* Status banner */}
        <div
          className={cn(
            "rounded-xl px-4 py-3 text-sm font-medium",
            isCorrect && "bg-green-50 text-green-800",
            isWrong && "bg-red-50 text-red-800",
            isEmpty && "bg-gray-50 text-gray-600",
          )}
        >
          {isCorrect && "✓ Jawaban kamu benar!"}
          {isWrong && "✗ Jawaban kamu salah."}
          {isEmpty && "— Soal tidak dijawab."}
        </div>

        {/* Question */}
        <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-5">
          <p className="text-xs text-gray-400 mb-2">Soal {questionNo}</p>
          <MarkdownRenderer content={q.body} />
        </div>

        {/* Options */}
        <div className="flex flex-col gap-2">
          {(q.options as string[]).map((opt, i) => {
            const isAnswer = i === q.answerIndex;
            const isUserAns = ans === i;
            return (
              <div
                key={i}
                className={cn(
                  "flex items-start gap-3 rounded-xl border-2 p-4 text-sm",
                  isAnswer && "border-green-500 bg-green-50",
                  !isAnswer && isUserAns && "border-red-400 bg-red-50",
                  !isAnswer && !isUserAns && "border-gray-200 bg-white",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                    isAnswer && "bg-green-500 text-white",
                    !isAnswer && isUserAns && "bg-red-400 text-white",
                    !isAnswer && !isUserAns && "bg-gray-100 text-gray-600",
                  )}
                >
                  {LETTERS[i]}
                </span>
                <div className="flex-1 pt-0.5">
                  <MarkdownRenderer content={opt} />
                  <div className="mt-1 flex flex-wrap gap-1">
                    {isAnswer && (
                      <span className="text-xs font-medium text-green-700 bg-green-100 rounded px-1.5 py-0.5">Kunci</span>
                    )}
                    {isUserAns && (
                      <span className="text-xs font-medium text-blue-700 bg-blue-100 rounded px-1.5 py-0.5">Jawaban kamu</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Explanation */}
        {q.explanation ? (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
            <p className="text-xs font-semibold text-amber-700 mb-2">Pembahasan</p>
            <MarkdownRenderer content={q.explanation} />
          </div>
        ) : (
          <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 text-xs text-gray-400 italic">
            Tidak ada pembahasan untuk soal ini.
          </div>
        )}
      </div>

      {/* Prev / Next */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 border-t border-gray-200 backdrop-blur-sm px-4 py-3 flex items-center gap-2">
        {questionNo > 1 ? (
          <Link href={`/attempt/${id}/review/${questionNo - 1}`} className="flex-1">
            <Button variant="outline" className="w-full">
              <ChevronLeft size={16} />
              Sebelumnya
            </Button>
          </Link>
        ) : (
          <div className="flex-1" />
        )}

        {questionNo < total ? (
          <Link href={`/attempt/${id}/review/${questionNo + 1}`} className="flex-1">
            <Button className="w-full">
              Berikutnya
              <ChevronRight size={16} />
            </Button>
          </Link>
        ) : (
          <Link href={`/attempt/${id}`} className="flex-1">
            <Button variant="outline" className="w-full">
              Lihat Hasil
            </Button>
          </Link>
        )}
      </div>
    </>
  );
}
