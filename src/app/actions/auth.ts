"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  clearLoginFailures,
  endSession,
  isLoginRateLimited,
  recordLoginFailure,
  startSession,
  verifyPassword,
} from "@/lib/auth";

export async function loginAction(
  _prevState: { error: string } | null,
  formData: FormData,
): Promise<{ error: string } | null> {
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/");

  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const key = `login:${ip}`;

  if (isLoginRateLimited(key)) {
    return { error: "Terlalu banyak percobaan. Coba lagi dalam 10 menit." };
  }

  if (!verifyPassword(password)) {
    recordLoginFailure(key);
    return { error: "Password salah." };
  }

  clearLoginFailures(key);
  await startSession();
  redirect(next.startsWith("/") ? next : "/");
}

export async function logoutAction() {
  await endSession();
  redirect("/login");
}
