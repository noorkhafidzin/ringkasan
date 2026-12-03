import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { eq } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { NewSummaryForm } from "./new-summary-form";

export const metadata: Metadata = { title: "Ringkasan Baru" };

interface Props {
  params: Promise<{ subjectId: string }>;
}

export default async function NewSummaryPage({ params }: Props) {
  const { subjectId } = await params;
  const subject = await db.query.subjects.findFirst({
    where: eq(subjects.id, subjectId),
    columns: { id: true, name: true },
  });
  if (!subject) notFound();

  return (
    <>
      <TopBar
        title="Ringkasan Baru"
        contentClassName="max-w-2xl md:max-w-3xl"
        left={
          <Link href={`/s/${subjectId}`}>
            <Button variant="ghost" size="icon-sm" aria-label="Kembali">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
      />
      <div className="mx-auto max-w-2xl p-4 md:max-w-3xl">
        <NewSummaryForm subjectId={subjectId} subjectName={subject.name} />
      </div>
    </>
  );
}
