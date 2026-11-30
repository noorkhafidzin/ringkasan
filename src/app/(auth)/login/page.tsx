import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { BookOpen } from "lucide-react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (await isAuthenticated()) redirect("/");

  const { next } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
            <BookOpen size={28} strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Ringkasan Belajar</h1>
          <p className="mt-1 text-sm text-gray-500">Masuk untuk mengakses materi dan latihan</p>
        </div>
        <div className="rounded-2xl bg-white p-6 border border-gray-200 shadow-sm">
          <LoginForm next={next} />
        </div>
      </div>
    </div>
  );
}
