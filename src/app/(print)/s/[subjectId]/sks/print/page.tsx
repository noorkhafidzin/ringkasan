import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { PrintButton } from "@/components/print/print-button";
import { SksDocument } from "@/components/sks/sks-document";
import { Button } from "@/components/ui/button";
import { getSksQuizzes } from "@/lib/sks";

interface Props {
  params: Promise<{ subjectId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subjectId } = await params;
  const subject = await db.query.subjects.findFirst({
    where: eq(subjects.id, subjectId),
    columns: { name: true },
  });
  return { title: subject ? `SKS ${subject.name}` : "Cetak SKS" };
}

export default async function SksPrintPage({ params }: Props) {
  const { subjectId } = await params;

  const subject = await db.query.subjects.findFirst({
    where: eq(subjects.id, subjectId),
    columns: { name: true },
  });
  if (!subject) notFound();

  const quizzes = await getSksQuizzes(subjectId);

  return (
    <main className="mx-auto max-w-[210mm] px-3 py-4 sm:px-6 sm:py-8 print:max-w-none print:p-0">
      <div className="print-hidden mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link href={`/s/${subjectId}/sks`}>
          <Button variant="outline" size="sm">
            <ArrowLeft size={15} />
            Kembali
          </Button>
        </Link>
        <PrintButton />
      </div>

      <article className="print-paper rounded-xl bg-white p-5 shadow-sm sm:p-8">
        {quizzes.length === 0 ? (
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{subject.name}</h1>
            <p className="mt-2 text-sm text-gray-600">
              Belum ada soal pada mata kuliah ini.
            </p>
          </div>
        ) : (
          <SksDocument subjectName={subject.name} quizzes={quizzes} />
        )}
      </article>
    </main>
  );
}
