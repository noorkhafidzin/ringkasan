"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { BottomNav } from "./bottom-nav";
import { Sidebar } from "./sidebar";
import { isImmersivePath } from "./nav-items";

/**
 * Chrome only. It never fetches data and never receives page data, so every
 * `children` tree stays a server component. The pathname decides whether the
 * sidebar and its offset apply.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const immersive = isImmersivePath(pathname);

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:border focus:border-gray-300 focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-gray-900 focus:shadow-lg dark:focus:border-gray-700 dark:focus:bg-gray-900 dark:focus:text-gray-100"
      >
        Lewati ke konten
      </a>

      {!immersive && <Sidebar />}

      <main
        id="content"
        tabIndex={-1}
        className={cn(
          "min-h-screen pb-24 outline-none",
          immersive ? "md:pb-0" : "md:pb-10 md:pl-56 lg:pl-60",
        )}
      >
        {children}
      </main>

      <BottomNav />
    </>
  );
}
