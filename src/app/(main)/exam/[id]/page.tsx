import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { examAttempts, questions, quizzes } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MarkdownRenderer } from "@/components/markdown/renderer";
import { formatDate } from "@/lib/utils";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  ListChecks,
  MessageSquare,
  MinusCircle,
  XCircle,
} from "lucide-react";

export const metadata: Metadata = { title: "Hasil Simulasi Ujian" };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ExamResultPage({ params }: Props) {
  const { id } = await params;

  const exam = await db.query.examAttempts.findFirst({
    where: eq(examAttempts.id, id),
  });

  if (!exam) notFound();
  if (!exam.completedAt) redirect(`/exam/${id}/play`);

  const [questionRows, quizRows] = await Promise.all([
    db.select().from(questions).where(inArray(questions.id, exam.questionIds)),
    exam.quizIds.length > 0
      ? db
          .select({ id: quizzes.id, title: quizzes.title })
          .from(quizzes)
          .where(inArray(quizzes.id, exam.quizIds))
      : Promise.resolve([]),
  ]);

  const questionMap = new Map(questionRows.map((question) => [question.id, question]));
  const orderedQuestions = exam.questionIds
    .map((questionId) => questionMap.get(questionId))
    .filter((question): question is NonNullable<typeof question> => Boolean(question));

  const answerMap = exam.answers as Record<string, number | null>;
  const wrongCount = orderedQuestions.filter(
    (question) =>
      answerMap[question.id] != null && answerMap[question.id] !== question.answerIndex,
  ).length;
  const emptyCount = Math.max(0, exam.totalQuestions - exam.correctCount - wrongCount);

  const quizTitleMap = new Map(quizRows.map((quiz) => [quiz.id, quiz.title]));
  const quizTitles = exam.quizIds
    .map((quizId) => quizTitleMap.get(quizId))
    .filter((title): title is string => Boolean(title));

  const passed = exam.score >= 80;
  const scoreColor = passed
    ? "text-green-600 dark:text-green-400"
    : exam.score >= 60
      ? "text-yellow-600 dark:text-yellow-400"
      : "text-red-600 dark:text-red-400";

  return (
    <>
      <TopBar
        title="Hasil Simulasi Ujian"
        contentClassName="max-w-lg md:max-w-2xl"
        left={
          <Link href="/exam">
            <Button variant="ghost" size="icon-sm" aria-label="Kembali ke simulasi ujian">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
      />

      <div className="mx-auto flex max-w-lg flex-col gap-5 p-4 pb-10 md:max-w-2xl">
        <Card className="p-6 text-center">
          <p className="mb-1 flex items-center justify-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
            <GraduationCap size={15} />
            Simulasi Ujian
          </p>
          <div className={`mb-2 text-6xl font-bold ${scoreColor}`}>{exam.score}</div>
          <Badge variant={passed ? "success" : exam.score >= 60 ? "warning" : "danger"} className="font-semibold">
            {passed ? "Lulus" : "Belum Lulus"}
          </Badge>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
            <span className="inline-flex items-center gap-1">
              <Clock size={13} />
              {exam.durationMinutes} menit
            </span>
            <span className="inline-flex items-center gap-1">
              <ListChecks size={13} />
              {exam.totalQuestions} soal
            </span>
            <span>{formatDate(exam.completedAt)}</span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-green-50 p-3 dark:bg-green-950/40">
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                {exam.correctCount}
              </p>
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

          <p className="mt-4 text-sm font-medium text-gray-700 dark:text-gray-300">
            Benar {exam.correctCount} dari {exam.totalQuestions} soal
          </p>
        </Card>

        {quizTitles.length > 0 && (
          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Latihan yang diujikan
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {quizTitles.map((title) => (
                <span
                  key={title}
                  className="rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 dark:bg-primary-950/40 dark:text-primary-300"
                >
                  {title}
                </span>
              ))}
            </div>
          </Card>
        )}

        <div className="flex flex-col gap-2">
          <h2 className="font-semibold">Daftar Soal</h2>
          {orderedQuestions.map((question, index) => {
            const userAnswer = answerMap[question.id];
            const isCorrect = userAnswer != null && userAnswer === question.answerIndex;
            const isWrong = userAnswer != null && userAnswer !== question.answerIndex;
            const isEmpty = userAnswer == null;

            return (
              <Link key={question.id} href={`/exam/${id}/review#soal-${index + 1}`}>
                <Card className="flex items-center gap-3 p-4 transition-all hover:border-primary-200 dark:hover:border-primary-700">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                    {isCorrect && <CheckCircle2 size={22} className="text-green-500" />}
                    {isWrong && <XCircle size={22} className="text-red-500 dark:text-red-400" />}
                    {isEmpty && <MinusCircle size={22} className="text-gray-300 dark:text-gray-600" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm">
                      <MarkdownRenderer
                        content={question.body.slice(0, 70) + (question.body.length > 70 ? "…" : "")}
                        inline
                      />
                    </div>
                  </div>
                  <Badge
                    variant={isCorrect ? "success" : isWrong ? "danger" : "secondary"}
                    className="shrink-0"
                  >
                    #{index + 1}
                  </Badge>
                </Card>
              </Link>
            );
          })}
        </div>

        {orderedQuestions.length > 0 && (
          <Link href={`/exam/${id}/review`}>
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
