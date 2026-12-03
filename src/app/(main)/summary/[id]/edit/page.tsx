import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { summaries } from "@/db/schema";
import { eq } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { EditSummaryForm } from "./edit-summary-form";

export const metadata: Metadata = { title: "Edit Ringkasan" };

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditSummaryPage({ params }: Props) {
  const { id } = await params;
  const summary = await db.query.summaries.findFirst({ where: eq(summaries.id, id) });
  if (!summary) notFound();

  return (
    <>
      <TopBar
        title="Edit Ringkasan"
        contentClassName="max-w-2xl md:max-w-3xl"
        left={
          <Link href={`/summary/${id}`}>
            <Button variant="ghost" size="icon-sm" aria-label="Kembali">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
      />
      <div className="mx-auto max-w-2xl p-4 md:max-w-3xl">
        <EditSummaryForm
          id={id}
          subjectId={summary.subjectId}
          title={summary.title}
          content={summary.content}
        />
      </div>
    </>
  );
}
