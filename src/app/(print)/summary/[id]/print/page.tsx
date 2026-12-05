import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { summaries, subjects } from "@/db/schema";
import { MarkdownRenderer } from "@/components/markdown/renderer";
import { PrintButton } from "@/components/print/print-button";
import { Button } from "@/components/ui/button";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const summary = await db.query.summaries.findFirst({
    where: eq(summaries.id, id),
    columns: { title: true },
  });
  return { title: summary ? `Cetak ${summary.title}` : "Cetak Ringkasan" };
}

export default async function SummaryPrintPage({ params }: Props) {
  const { id } = await params;

  const summary = await db.query.summaries.findFirst({
    where: eq(summaries.id, id),
  });
  if (!summary) notFound();

  const subject = await db.query.subjects.findFirst({
    where: eq(subjects.id, summary.subjectId),
    columns: { name: true },
  });

  return (
    <main className="mx-auto max-w-[210mm] px-3 py-4 sm:px-6 sm:py-8 print:max-w-none print:p-0">
      <div className="print-hidden mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link href={`/summary/${summary.id}`}>
          <Button variant="outline" size="sm">
            <ArrowLeft size={15} />
            Kembali
          </Button>
        </Link>
        <PrintButton />
      </div>

      <article className="print-paper rounded-xl bg-white p-5 shadow-sm sm:p-8">
        <header className="mb-6 border-b border-gray-300 pb-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary-600">
            {subject?.name ?? "Mata Kuliah"}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            {summary.title}
          </h1>
        </header>

        <MarkdownRenderer content={summary.content} />
      </article>
    </main>
  );
}
