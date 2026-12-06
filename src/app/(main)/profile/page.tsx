import type { Metadata } from "next";
import { getUserProfile, getQuizPerformanceAnalysis } from "@/app/actions/profile";
import { getExamPerformance } from "@/app/actions/exam";
import { ProfileView } from "./profile-view";

export const metadata: Metadata = {
  title: "Profil & Pencapaian",
  description: "Pengaturan profil, ganti password, analisis hasil latihan, dan riwayat simulasi ujian.",
};

export default async function ProfilePage() {
  const [profile, analysis, examAnalysis] = await Promise.all([
    getUserProfile(),
    getQuizPerformanceAnalysis(),
    getExamPerformance(),
  ]);

  return <ProfileView profile={profile} analysis={analysis} examAnalysis={examAnalysis} />;
}
