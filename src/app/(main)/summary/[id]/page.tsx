import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { summaries, subjects } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { SummaryReaderView } from "@/components/summary/summary-reader-view";

interface Props {
  params: Promise<{ id: string }>;
}

// Shared between generateMetadata and the page: one query instead of two.
const getSummary = cache(async (id: string) => {
  return db.query.summaries.findFirst({ where: eq(summaries.id, id) });
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = await getSummary(id);
  return { title: s?.title ?? "Ringkasan" };
}

export default async function SummaryPage({ params }: Props) {
  const { id } = await params;
  const summary = await getSummary(id);
  if (!summary) notFound();

  const [subject, allSummaries] = await Promise.all([
    db.query.subjects.findFirst({
      where: eq(subjects.id, summary.subjectId),
      columns: { id: true, name: true },
    }),
    db
      .select({ id: summaries.id, title: summaries.title, position: summaries.position })
      .from(summaries)
      .where(eq(summaries.subjectId, summary.subjectId))
      .orderBy(asc(summaries.position), asc(summaries.createdAt)),
  ]);

  const currentIndex = allSummaries.findIndex((s) => s.id === id);
  const prevSummary = currentIndex > 0 ? allSummaries[currentIndex - 1]! : null;
  const nextSummary =
    currentIndex >= 0 && currentIndex < allSummaries.length - 1
      ? allSummaries[currentIndex + 1]!
      : null;

  return (
    <SummaryReaderView
      summary={summary}
      subjectName={subject?.name ?? "Mata Kuliah"}
      prevSummary={prevSummary}
      nextSummary={nextSummary}
      chapterIndex={currentIndex >= 0 ? currentIndex + 1 : 1}
      totalChapters={allSummaries.length}
    />
  );
}
