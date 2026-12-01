import type { Metadata } from "next";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { desc } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { AppLogo } from "@/components/ui/app-logo";
import { SubjectList } from "./subject-list";

export const metadata: Metadata = { title: "Beranda" };

export default async function HomePage() {
  const data = await db
    .select()
    .from(subjects)
    .orderBy(desc(subjects.createdAt));

  return (
    <>
      <TopBar
        title="Ringkasan Belajar"
        subtitle="Mata Kuliah & Pelajaran"
        left={<AppLogo size={28} className="mr-0.5" />}
      />
      <div className="mx-auto max-w-lg p-4">
        <SubjectList subjects={data} />
      </div>
    </>
  );
}
