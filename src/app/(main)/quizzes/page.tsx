import type { Metadata } from "next";
import { getQuizPerformanceAnalysis } from "@/app/actions/profile";
import { QuizzesView } from "./quizzes-view";

export const metadata: Metadata = {
  title: "Daftar Latihan Soal",
  description: "Daftar lengkap latihan soal dari semua mata kuliah.",
};

export default async function QuizzesPage() {
  const data = await getQuizPerformanceAnalysis();
  return <QuizzesView data={data} />;
}
