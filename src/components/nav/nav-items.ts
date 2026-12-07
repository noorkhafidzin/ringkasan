import type { LucideIcon } from "lucide-react";
import { BookOpen, GraduationCap, ListChecks, User } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
}

/**
 * Routes that hide the global chrome so the quiz and its review keep the full
 * screen. Matching is explicit: a pathname that merely contains "/play" or
 * "/review" must not lose the sidebar.
 */
export function isImmersivePath(pathname: string): boolean {
  return (
    /^\/quiz\/[^/]+\/play\/?$/.test(pathname) ||
    /^\/exam\/[^/]+\/play\/?$/.test(pathname) ||
    /^\/attempt\/[^/]+\/review(?:\/|$)/.test(pathname) ||
    /^\/exam\/[^/]+\/review(?:\/|$)/.test(pathname)
  );
}

/** Shared active-state logic for the sidebar and the mobile bottom nav. */
export function getNavItems(pathname: string): NavItem[] {
  const isRingkasanActive =
    pathname === "/" || pathname.startsWith("/s/") || pathname.startsWith("/summary/");

  const isLatihanActive =
    pathname === "/quizzes" ||
    pathname.startsWith("/quiz/") ||
    pathname.startsWith("/attempt/");

  const isExamActive = pathname === "/exam" || pathname.startsWith("/exam/");

  const isProfileActive =
    pathname.startsWith("/profile") || pathname.startsWith("/storage");

  return [
    { href: "/", label: "Ringkasan", icon: BookOpen, active: isRingkasanActive },
    { href: "/quizzes", label: "Latihan", icon: ListChecks, active: isLatihanActive },
    { href: "/exam", label: "Ujian", icon: GraduationCap, active: isExamActive },
    { href: "/profile", label: "Profile", icon: User, active: isProfileActive },
  ];
}
