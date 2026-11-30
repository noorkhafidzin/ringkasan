"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ListChecks, User, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/actions/auth";

export function BottomNav() {
  const pathname = usePathname();

  // Sembunyikan navigasi bawah saat sedang dalam mode pengerjaan kuis
  if (pathname.includes("/play")) {
    return null;
  }

  const isRingkasanActive =
    pathname === "/" ||
    pathname.startsWith("/s/") ||
    pathname.startsWith("/summary/");

  const isLatihanActive =
    pathname === "/quizzes" ||
    pathname.startsWith("/quiz/") ||
    pathname.startsWith("/attempt/");

  const isProfileActive = pathname.startsWith("/profile");

  const navLinks = [
    {
      href: "/",
      label: "Ringkasan",
      icon: BookOpen,
      active: isRingkasanActive,
    },
    {
      href: "/quizzes",
      label: "Latihan",
      icon: ListChecks,
      active: isLatihanActive,
    },
    {
      href: "/profile",
      label: "Profile",
      icon: User,
      active: isProfileActive,
    },
  ];

  return (
    <nav
      aria-label="Navigasi Utama"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur-sm safe-area-inset-bottom"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-1">
        {navLinks.map(({ href, label, icon: Icon, active }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex min-h-[48px] min-w-[56px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-xs font-medium transition-colors select-none",
              active
                ? "text-primary-600 font-semibold"
                : "text-gray-500 hover:text-gray-900",
            )}
          >
            <Icon size={20} strokeWidth={active ? 2.5 : 1.75} />
            <span className="leading-none">{label}</span>
          </Link>
        ))}

        <form action={logoutAction} className="flex-1">
          <button
            type="submit"
            className="flex min-h-[48px] min-w-[56px] w-full flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-xs font-medium text-gray-500 transition-colors hover:text-red-600 select-none cursor-pointer"
            aria-label="Keluar dari akun"
          >
            <LogOut size={20} strokeWidth={1.75} />
            <span className="leading-none">Keluar</span>
          </button>
        </form>
      </div>
    </nav>
  );
}
