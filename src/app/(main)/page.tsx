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
        contentClassName="max-w-lg md:max-w-3xl"
        left={<AppLogo size={28} className="mr-0.5 md:hidden" />}
      />
      <div className="mx-auto max-w-lg p-4 md:max-w-3xl">
        <SubjectList subjects={data} />
      </div>
    </>
  );
}
