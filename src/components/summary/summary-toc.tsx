"use client";

import { useEffect, useRef, useState } from "react";
import { List, X, ChevronRight, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TocHeading } from "@/lib/markdown-utils";

interface SummaryTocProps {
  headings: TocHeading[];
}

export function SummaryToc({ headings }: SummaryTocProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const showScrollTopRef = useRef(false);

  // Track scroll position for the "back to top" button (rAF-throttled, one state flip).
  useEffect(() => {
    if (typeof window === "undefined") return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const next = window.scrollY > 280;
      if (next !== showScrollTopRef.current) {
        showScrollTopRef.current = next;
        setShowScrollTop(next);
      }
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  // Track active heading on scroll
  useEffect(() => {
    if (headings.length === 0 || typeof window === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) {
          setActiveId(visible.target.id);
        }
      },
      {
        rootMargin: "-15% 0px -70% 0px",
        threshold: 0,
      },
    );

    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  function scrollToTop() {
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scrollToHeading(id: string) {
    setIsOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (headings.length === 0 && !showScrollTop) {
    return null;
  }

  return (
    <>
      {/* Floating Action Controls on Bottom-Right */}
      <div className="fixed right-3.5 bottom-20 z-30 flex flex-col items-center gap-2">
        {/* Floating Scroll to Top Button */}
        {showScrollTop && (
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Kembali ke paling atas"
            title="Ke Paling Atas"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200/90 bg-white text-gray-600 shadow-md transition-transform active:scale-95 hover:text-primary-600 cursor-pointer dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:text-primary-400"
          >
            <ArrowUp size={17} />
          </button>
        )}

        {/* Floating TOC Trigger Button */}
        {headings.length > 0 && (
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="Buka Daftar Isi Materi"
            title="Daftar Isi"
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full border border-gray-200/90 bg-white text-gray-700 shadow-md transition-transform active:scale-95 hover:text-gray-900 cursor-pointer dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:text-gray-100",
              isOpen && "ring-2 ring-primary-500 ring-offset-2",
            )}
          >
            <List size={18} />
          </button>
        )}
      </div>

      {/* Floating TOC Popup / Drawer */}
      {isOpen && headings.length > 0 && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/20"
            onClick={() => setIsOpen(false)}
          />

          {/* Floating Card */}
          <div className="fixed right-3.5 bottom-20 z-50 flex w-72 max-w-[calc(100vw-2rem)] max-h-[65vh] flex-col rounded-2xl border border-gray-200 bg-white p-3.5 shadow-xl dark:border-gray-800 dark:bg-gray-900">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-2 dark:border-gray-800">
              <div className="flex items-center gap-1.5">
                <List size={15} className="text-primary-600 dark:text-primary-400" />
                <span className="text-xs font-bold text-gray-900 dark:text-gray-100">Daftar Isi</span>
                <span className="text-[10px] text-gray-400 dark:text-gray-500">({headings.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup Daftar Isi"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-200"
              >
                <X size={15} />
              </button>
            </div>

            {/* List */}
            <nav className="flex flex-col gap-0.5 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={scrollToTop}
                className="flex items-center gap-1.5 text-left rounded-lg px-2 py-1.5 text-xs text-primary-600 hover:bg-primary-50 font-medium transition-colors cursor-pointer min-h-[34px] border-b border-gray-100 mb-1 dark:text-primary-300 dark:hover:bg-primary-950/50 dark:border-gray-800"
              >
                <ArrowUp size={13} />
                <span>Kembali ke Paling Atas</span>
              </button>

              {headings.map((h) => {
                const isActive = activeId === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => scrollToHeading(h.id)}
                    className={cn(
                      "flex items-center justify-between text-left rounded-lg px-2 py-1.5 text-xs transition-colors cursor-pointer min-h-[34px]",
                      h.level === 1 && "font-semibold text-gray-900 dark:text-gray-100",
                      h.level === 2 && "pl-3 text-gray-700 dark:text-gray-300",
                      h.level >= 3 && "pl-5 text-gray-500 text-[11px] dark:text-gray-400",
                      isActive
                        ? "bg-primary-50 font-medium text-primary-700 dark:bg-primary-950/50 dark:text-primary-300"
                        : "hover:bg-gray-50 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-gray-100",
                    )}
                  >
                    <span className="truncate">{h.text}</span>
                    {isActive && <ChevronRight size={13} className="shrink-0 text-primary-500 ml-1 dark:text-primary-400" />}
                  </button>
                );
              })}
            </nav>
          </div>
        </>
      )}
    </>
  );
}
