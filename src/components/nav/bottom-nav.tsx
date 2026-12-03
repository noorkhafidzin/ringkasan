"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ListChecks, User, LogOut, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/actions/auth";

export function BottomNav() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const lastScrollY = useRef(0);

  // Sembunyikan navigasi bawah saat sedang dalam mode pengerjaan kuis atau pembahasan penuh
  const isHidden = pathname.includes("/play") || pathname.includes("/review");

  useEffect(() => {
    if (typeof window === "undefined") return;

    let frame = 0;

    function evaluate() {
      frame = 0;
      const currentY = window.scrollY;
      const diff = currentY - lastScrollY.current;

      // Always expand at the very top of the page
      if (currentY < 40) {
        setIsCollapsed(false);
        lastScrollY.current = currentY;
        return;
      }

      // Scroll down threshold
      if (diff > 12 && currentY > 60) {
        setIsCollapsed(true);
      } else if (diff < -12) {
        // Scroll up threshold
        setIsCollapsed(false);
      }

      lastScrollY.current = currentY;
    }

    function handleScroll() {
      if (frame) return;
      frame = requestAnimationFrame(evaluate);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (isHidden) {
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

  const activeLink = navLinks.find((l) => l.active) ?? navLinks[0]!;
  const ActiveIcon = activeLink.icon;

  return (
    <nav
      aria-label="Navigasi Utama"
      className={cn(
        "fixed bottom-3.5 left-1/2 -translate-x-1/2 z-40 transition-[width] duration-300 ease-out select-none",
        isCollapsed
          ? "w-auto max-w-[180px]"
          : "w-[calc(100%-1.75rem)] max-w-sm sm:max-w-md",
      )}
    >
      <div
        className={cn(
          "rounded-full bg-white border border-gray-200/90 shadow-lg shadow-gray-900/5 transition-all duration-300 dark:border-gray-800 dark:bg-gray-900 dark:shadow-black/40",
          isCollapsed ? "px-3 py-1" : "px-2 py-1",
        )}
      >
        {isCollapsed ? (
          /* Collapsed State: compact pill with active item */
          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            title="Klik untuk membuka menu navigasi"
            className="flex min-h-[44px] items-center gap-2 px-2 text-xs font-semibold text-primary-700 hover:text-primary-800 transition-colors cursor-pointer dark:text-primary-300 dark:hover:text-primary-200"
          >
            <ActiveIcon size={18} strokeWidth={2.25} />
            <span className="truncate max-w-[90px]">{activeLink.label}</span>
            <ChevronUp size={14} className="text-gray-400 shrink-0 dark:text-gray-500" />
          </button>
        ) : (
          /* Expanded Full State: Ringkasan | Latihan | Profile | Keluar */
          <div className="flex items-center justify-between gap-1">
            {navLinks.map(({ href, label, icon: Icon, active }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex min-h-[44px] min-w-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-medium transition-all",
                  active
                    ? "bg-primary-50 text-primary-700 font-semibold shadow-xs dark:bg-primary-950/50 dark:text-primary-300"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100",
                )}
              >
                <Icon size={17} strokeWidth={active ? 2.5 : 1.75} />
                <span className="leading-tight">{label}</span>
              </Link>
            ))}

            <form action={logoutAction} className="flex-1">
              <button
                type="submit"
                className="flex min-h-[44px] min-w-[54px] w-full flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-medium text-gray-500 transition-all hover:text-red-600 hover:bg-red-50/50 cursor-pointer dark:text-gray-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                aria-label="Keluar dari akun"
              >
                <LogOut size={17} strokeWidth={1.75} />
                <span className="leading-tight">Keluar</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </nav>
  );
}
