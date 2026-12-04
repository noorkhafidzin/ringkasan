"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { AppLogo } from "@/components/ui/app-logo";
import { logoutAction } from "@/app/actions/auth";
import { cn } from "@/lib/utils";
import { getNavItems } from "./nav-items";

export function Sidebar() {
  const pathname = usePathname();
  const items = getNavItems(pathname);

  return (
    <aside
      aria-label="Navigasi samping"
      className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col border-r border-gray-200 bg-white md:flex lg:w-60 dark:border-gray-800 dark:bg-gray-950"
    >
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-gray-100 px-4 dark:border-gray-800">
        <AppLogo size={30} />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-tight text-gray-900 dark:text-gray-100">
            Ringkasan
          </p>
          <p className="truncate text-[11px] leading-tight text-gray-500 dark:text-gray-400">
            Belajar
          </p>
        </div>
      </div>

      <nav aria-label="Navigasi utama" className="flex flex-1 flex-col gap-1 p-3">
        {items.map(({ href, label, icon: Icon, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
              active
                ? "bg-primary-50 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-gray-100",
            )}
          >
            <Icon size={18} strokeWidth={active ? 2.4 : 1.8} className="shrink-0" />
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </nav>

      <div className="shrink-0 border-t border-gray-100 p-3 dark:border-gray-800">
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-medium text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-gray-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <LogOut size={18} strokeWidth={1.8} className="shrink-0" />
            <span>Keluar</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
