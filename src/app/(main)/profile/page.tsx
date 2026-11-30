import type { Metadata } from "next";
import { getUserProfile, getQuizPerformanceAnalysis } from "@/app/actions/profile";
import { ProfileView } from "./profile-view";

export const metadata: Metadata = {
  title: "Profil & Pencapaian",
  description: "Pengaturan profil, ganti password, dan analisis hasil latihan materi.",
};

export default async function ProfilePage() {
  const [profile, analysis] = await Promise.all([
    getUserProfile(),
    getQuizPerformanceAnalysis(),
  ]);

  return <ProfileView profile={profile} analysis={analysis} />;
}
