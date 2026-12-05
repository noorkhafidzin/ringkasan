import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/db";
import { questions, quizzes, subjects } from "@/db/schema";
import {
  AnswerKey,
  QuestionList,
} from "@/components/print/question-list";
import { PrintButton } from "@/components/print/print-button";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PrintMode = "questions" | "key" | "explanations";

const MODES: Array<{ id: PrintMode; label: string }> = [
  { id: "questions", label: "Soal saja" },
  { id: "key", label: "Soal + kunci jawaban" },
  { id: "explanations", label: "Soal + pembahasan" },
];

function parseMode(value: string | undefined): PrintMode {
  return MODES.some((mode) => mode.id === value)
    ? (value as PrintMode)
    : "key";
}

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const quiz = await db.query.quizzes.findFirst({
    where: eq(quizzes.id, id),
    columns: { title: true },
  });
  return { title: quiz ? `Cetak ${quiz.title}` : "Cetak Latihan" };
}

export default async function QuizPrintPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { mode: rawMode } = await searchParams;
  const mode = parseMode(rawMode);

  const quiz = await db.query.quizzes.findFirst({ where: eq(quizzes.id, id) });
  if (!quiz) notFound();

  const [subject, questionList] = await Promise.all([
    db.query.subjects.findFirst({
      where: eq(subjects.id, quiz.subjectId),
      columns: { name: true },
    }),
    db
      .select()
      .from(questions)
      .where(eq(questions.quizId, id))
      .orderBy(asc(questions.position)),
  ]);

  const modeLabel = MODES.find((item) => item.id === mode)!.label;

  return (
    <main className="mx-auto max-w-[210mm] px-3 py-4 sm:px-6 sm:py-8 print:max-w-none print:p-0">
      <div className="print-hidden mb-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href={`/quiz/${quiz.id}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft size={15} />
              Kembali
            </Button>
          </Link>
          <PrintButton />
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-white p-1 shadow-sm">
          {MODES.map((item) => (
            <Link
              key={item.id}
              href={`/quiz/${quiz.id}/print?mode=${item.id}`}
              className={cn(
                "flex-1 rounded-lg px-3 py-2 text-center text-xs font-medium transition-colors",
                mode === item.id
                  ? "bg-primary-600 text-white"
                  : "text-gray-600 hover:bg-gray-100",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <article className="print-paper rounded-xl bg-white p-5 shadow-sm sm:p-8">
        <header className="mb-6 border-b border-gray-300 pb-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary-600">
            {subject?.name ?? "Mata Kuliah"}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            {quiz.title}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {questionList.length} soal · {modeLabel}
          </p>
        </header>

        {questionList.length === 0 ? (
          <p className="text-sm text-gray-600">
            Set latihan ini belum memiliki soal.
          </p>
        ) : (
          <>
            <QuestionList
              questions={questionList}
              showAnswers={mode === "explanations"}
              showExplanations={mode === "explanations"}
            />

            {mode === "key" && (
              <section className="print-page-break mt-10 border-t border-gray-300 pt-6">
                <h2 className="text-lg font-bold text-gray-900">
                  Kunci Jawaban
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Periksa jawabanmu setelah selesai mengerjakan.
                </p>
                <AnswerKey questions={questionList} />
              </section>
            )}
          </>
        )}
      </article>
    </main>
  );
}
