import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { quizzes, questions } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { QuizEditor } from "./quiz-editor";

export const metadata: Metadata = { title: "Kelola Soal" };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function QuizEditPage({ params }: Props) {
  const { id } = await params;

  const quiz = await db.query.quizzes.findFirst({ where: eq(quizzes.id, id) });
  if (!quiz) notFound();

  const questionList = await db
    .select()
    .from(questions)
    .where(eq(questions.quizId, id))
    .orderBy(asc(questions.position));

  return (
    <>
      <TopBar
        title="Kelola Soal"
        contentClassName="max-w-2xl md:max-w-3xl"
        left={
          <Link href={`/quiz/${id}`}>
            <Button variant="ghost" size="icon-sm" aria-label="Kembali">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
      />
      <div className="mx-auto max-w-2xl p-4 md:max-w-3xl">
        <QuizEditor
          quizId={id}
          quizTitle={quiz.title}
          subjectId={quiz.subjectId}
          questions={questionList.map((q) => ({
            ...q,
            options: q.options as string[],
          }))}
        />
      </div>
    </>
  );
}
