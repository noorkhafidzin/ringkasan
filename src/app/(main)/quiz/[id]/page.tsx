import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { quizzes, questions, attempts, subjects } from "@/db/schema";
import { eq, asc, desc } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Pencil, Clock, Trophy } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { QuizStartAction } from "./quiz-start-action";
import { QuizPrintMenu } from "./print-menu";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const q = await db.query.quizzes.findFirst({
    where: eq(quizzes.id, id),
    columns: { title: true },
  });
  return { title: q?.title ?? "Set Latihan" };
}

export default async function QuizDetailPage({ params }: Props) {
  const { id } = await params;

  const quiz = await db.query.quizzes.findFirst({ where: eq(quizzes.id, id) });
  if (!quiz) notFound();

  const [subject, questionList, attemptList] = await Promise.all([
    db.query.subjects.findFirst({
      where: eq(subjects.id, quiz.subjectId),
      columns: { name: true },
    }),
    db.select().from(questions).where(eq(questions.quizId, id)).orderBy(asc(questions.position)),
    db.select().from(attempts).where(eq(attempts.quizId, id)).orderBy(desc(attempts.createdAt)).limit(20),
  ]);

  const questionCount = questionList.length;

  return (
    <>
      <TopBar
        title={quiz.title}
        subtitle={subject?.name}
        contentClassName="max-w-lg md:max-w-3xl"
        left={
          <Link href={`/s/${quiz.subjectId}?tab=latihan`}>
            <Button variant="ghost" size="icon-sm" aria-label={`Kembali ke ${subject?.name ?? "Mata Kuliah"}`}>
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
        right={
          <div className="flex items-center gap-0.5">
            <QuizPrintMenu quizId={id} />
            <Link href={`/quiz/${id}/edit`}>
              <Button variant="ghost" size="icon-sm" aria-label="Edit soal">
                <Pencil size={16} />
              </Button>
            </Link>
          </div>
        }
      />

      <div className="mx-auto max-w-lg p-4 flex flex-col gap-5 md:max-w-3xl">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4 text-center">
            <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">{questionCount}</p>
            <p className="text-xs text-gray-500 mt-1 dark:text-gray-400">soal</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">{attemptList.length}</p>
            <p className="text-xs text-gray-500 mt-1 dark:text-gray-400">percobaan</p>
          </Card>
        </div>

        {/* Start button */}
        {questionCount > 0 ? (
          <QuizStartAction quizId={id} />
        ) : (
          <div className="rounded-xl border-2 border-dashed border-gray-200 p-6 text-center text-sm text-gray-400 dark:border-gray-800 dark:text-gray-500">
            Tambahkan soal terlebih dahulu sebelum memulai latihan.
            <div className="mt-3">
              <Link href={`/quiz/${id}/edit`}>
                <Button size="sm" variant="outline">
                  <Pencil size={15} />
                  Kelola Soal
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Attempt history */}
        {attemptList.length > 0 && (
          <div className="flex flex-col gap-3">
            <h2 className="font-semibold flex items-center gap-2">
              <Clock size={16} className="text-gray-400 dark:text-gray-500" />
              Riwayat Percobaan
            </h2>
            {attemptList.map((attempt) => (
              <Link key={attempt.id} href={`/attempt/${attempt.id}`}>
                <Card className="flex items-center gap-3 p-4 hover:border-primary-200 hover:shadow-md transition-all dark:hover:border-primary-700">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-yellow-100 dark:bg-yellow-950/50">
                    <Trophy size={18} className="text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-400 dark:text-gray-500">{formatDate(attempt.createdAt)}</p>
                  </div>
                  <Badge
                    variant={
                      attempt.score >= 80
                        ? "success"
                        : attempt.score >= 60
                        ? "warning"
                        : "danger"
                    }
                    className="text-base font-bold px-3 py-1"
                  >
                    {attempt.score}
                  </Badge>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
