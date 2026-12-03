import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { AppLogo } from "@/components/ui/app-logo";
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4 dark:bg-gray-950">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mb-3 inline-flex items-center justify-center">
            <AppLogo size={68} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Ringkasan Belajar</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Masuk untuk mengakses materi dan latihan</p>
        </div>
        <div className="rounded-2xl bg-white p-6 border border-gray-200 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <LoginForm next={next} />
        </div>
      </div>
    </div>
  );
}
