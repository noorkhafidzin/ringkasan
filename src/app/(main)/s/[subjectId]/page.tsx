import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { subjects, summaries, quizzes } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus, ChevronRight, FileText, ListChecks, Zap } from "lucide-react";
import { SubjectTabs } from "./subject-tabs";
import { formatDate, truncate } from "@/lib/utils";

interface Props {
  params: Promise<{ subjectId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subjectId } = await params;
  const subject = await db.query.subjects.findFirst({
    where: eq(subjects.id, subjectId),
    columns: { name: true },
  });
  return { title: subject?.name ?? "Matkul" };
}

export default async function SubjectPage({ params }: Props) {
  const { subjectId } = await params;

  const subject = await db.query.subjects.findFirst({
    where: eq(subjects.id, subjectId),
  });
  if (!subject) notFound();

  const [summaryList, quizList] = await Promise.all([
    db
      .select()
      .from(summaries)
      .where(eq(summaries.subjectId, subjectId))
      .orderBy(asc(summaries.position), asc(summaries.createdAt)),
    db
      .select()
      .from(quizzes)
      .where(eq(quizzes.subjectId, subjectId))
      .orderBy(asc(quizzes.position), asc(quizzes.createdAt)),
  ]);

  return (
    <>
      <TopBar
        title={subject.name}
        contentClassName="max-w-lg md:max-w-3xl"
        left={
          <Link href="/">
            <Button variant="ghost" size="icon-sm" aria-label="Kembali">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
        right={
          <Link href={`/s/${subjectId}/sks`}>
            <Button variant="ghost" size="sm" aria-label="Sistem Kebut Semalam">
              <Zap size={15} />
              SKS
            </Button>
          </Link>
        }
      />
      <div className="mx-auto max-w-lg p-4 md:max-w-3xl">
        <Suspense fallback={<div className="p-8 text-center text-sm text-gray-400 dark:text-gray-500">Memuat materi...</div>}>
          <SubjectTabs
            subjectId={subjectId}
            summaries={summaryList.map((s) => ({
              ...s,
              createdAt: s.createdAt.getTime(),
            }))}
            quizzes={quizList.map((q) => ({
              ...q,
              createdAt: q.createdAt.getTime(),
            }))}
          />
        </Suspense>
      </div>
    </>
  );
}
