import type { Metadata } from "next";
import { db } from "@/db";
import { subjects } from "@/db/schema";
import { desc } from "drizzle-orm";
import { TopBar } from "@/components/nav/top-bar";
import { SubjectList } from "./subject-list";

export const metadata: Metadata = { title: "Beranda" };

export default async function HomePage() {
  const data = await db
    .select()
    .from(subjects)
    .orderBy(desc(subjects.createdAt));

  return (
    <>
      <TopBar title="Matkul / Mapel" />
      <div className="mx-auto max-w-lg p-4">
        <SubjectList subjects={data} />
      </div>
    </>
  );
}
