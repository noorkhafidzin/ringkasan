import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, ListChecks, Printer } from "lucide-react";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { TopBar } from "@/components/nav/top-bar";
import { SksDocument } from "@/components/sks/sks-document";
import { Button } from "@/components/ui/button";
import { getSksQuizzes } from "@/lib/sks";

export const metadata: Metadata = { title: "SKS" };

interface Props {
  params: Promise<{ subjectId: string }>;
}

export default async function SksPage({ params }: Props) {
  const { subjectId } = await params;

  const subject = await db.query.subjects.findFirst({
    where: eq(subjects.id, subjectId),
    columns: { name: true },
  });
  if (!subject) notFound();

  const quizzes = await getSksQuizzes(subjectId);

  return (
    <>
      <TopBar
        title="SKS"
        subtitle={subject.name}
        contentClassName="max-w-lg md:max-w-3xl"
        left={
          <Link href={`/s/${subjectId}`}>
            <Button variant="ghost" size="icon-sm" aria-label="Kembali">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
        right={
          quizzes.length > 0 ? (
            <Link href={`/s/${subjectId}/sks/print`}>
              <Button variant="ghost" size="sm">
                <Printer size={15} />
                Cetak
              </Button>
            </Link>
          ) : undefined
        }
      />

      <div className="mx-auto max-w-lg p-4 md:max-w-3xl">
        {quizzes.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center text-gray-400 dark:border-gray-800 dark:text-gray-500">
            <ListChecks size={36} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm">Belum ada soal untuk SKS</p>
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              Tambahkan set latihan dan soal terlebih dahulu.
            </p>
            <Link
              href={`/s/${subjectId}?tab=latihan`}
              className="mt-4 inline-block"
            >
              <Button size="sm" variant="outline">
                <ListChecks size={15} />
                Buka Latihan
              </Button>
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 dark:border-gray-800 dark:bg-gray-900">
            <SksDocument subjectName={subject.name} quizzes={quizzes} />
          </div>
        )}
      </div>
    </>
  );
}
