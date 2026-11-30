import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { summaries } from "@/db/schema";
import { eq } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil } from "lucide-react";
import { MarkdownRenderer } from "@/components/markdown/renderer";
import { SummaryToc } from "@/components/summary/summary-toc";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = await db.query.summaries.findFirst({
    where: eq(summaries.id, id),
    columns: { title: true },
  });
  return { title: s?.title ?? "Ringkasan" };
}

export default async function SummaryPage({ params }: Props) {
  const { id } = await params;
  const summary = await db.query.summaries.findFirst({ where: eq(summaries.id, id) });
  if (!summary) notFound();

  return (
    <>
      <TopBar
        title={summary.title}
        left={
          <Link href={`/s/${summary.subjectId}`}>
            <Button variant="ghost" size="icon-sm" aria-label="Kembali">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
        right={
          <Link href={`/summary/${id}/edit`}>
            <Button variant="ghost" size="icon-sm" aria-label="Edit">
              <Pencil size={16} />
            </Button>
          </Link>
        }
      />
      <article className="mx-auto w-full max-w-2xl min-w-0 overflow-x-hidden p-4 pb-24">
        <MarkdownRenderer content={summary.content} className="prose-base" />
      </article>
      <SummaryToc content={summary.content} />
    </>
  );
}
