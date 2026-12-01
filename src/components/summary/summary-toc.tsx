"use client";

import { useMemo, useState, useEffect } from "react";
import { List, X, ChevronRight, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { slugifyHeading } from "@/components/markdown/renderer";

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

export function parseHeadings(content: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const lines = content.split("\n");
  const seen = new Map<string, number>();

  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = line.match(/^(#{1,4})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const rawText = match[2].trim();
      const cleanText = rawText
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/`(.*?)`/g, "$1")
        .replace(/\$(.*?)\$/g, "$1")
        .trim();

      const baseSlug = slugifyHeading(cleanText) || `heading-${headings.length + 1}`;
      let slug = baseSlug;
      const count = seen.get(baseSlug) ?? 0;
      if (count > 0) {
        slug = `${baseSlug}-${count}`;
      }
      seen.set(baseSlug, count + 1);

      headings.push({
        id: slug,
        text: cleanText,
        level,
      });
    }
  }

  return headings;
}

interface SummaryTocProps {
  content: string;
}

export function SummaryToc({ content }: SummaryTocProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const [showScrollTop, setShowScrollTop] = useState(false);

  const headings = useMemo(() => parseHeadings(content), [content]);

  // Track scroll position for "Back to top" button
  useEffect(() => {
    if (typeof window === "undefined") return;

    function handleScroll() {
      setShowScrollTop(window.scrollY > 280);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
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
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200/90 bg-white/95 text-gray-600 shadow-md backdrop-blur-md transition-all active:scale-95 hover:bg-white hover:text-primary-600 cursor-pointer animate-in fade-in"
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
              "flex h-11 w-11 items-center justify-center rounded-full border border-gray-200/90 bg-white/95 text-gray-700 shadow-md backdrop-blur-md transition-all active:scale-95 hover:bg-white hover:text-gray-900 cursor-pointer",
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
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-2xs transition-opacity"
            onClick={() => setIsOpen(false)}
          />

          {/* Floating Card */}
          <div className="fixed right-3.5 bottom-20 z-50 flex w-72 max-w-[calc(100vw-2rem)] max-h-[65vh] flex-col rounded-2xl border border-gray-200 bg-white p-3.5 shadow-xl transition-all">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-2">
              <div className="flex items-center gap-1.5">
                <List size={15} className="text-primary-600" />
                <span className="text-xs font-bold text-gray-900">Daftar Isi</span>
                <span className="text-[10px] text-gray-400">({headings.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup Daftar Isi"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* List */}
            <nav className="flex flex-col gap-0.5 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={scrollToTop}
                className="flex items-center gap-1.5 text-left rounded-lg px-2 py-1.5 text-xs text-primary-600 hover:bg-primary-50 font-medium transition-colors cursor-pointer min-h-[34px] border-b border-gray-100 mb-1"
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
                      h.level === 1 && "font-semibold text-gray-900",
                      h.level === 2 && "pl-3 text-gray-700",
                      h.level >= 3 && "pl-5 text-gray-500 text-[11px]",
                      isActive
                        ? "bg-primary-50 font-medium text-primary-700"
                        : "hover:bg-gray-50 hover:text-gray-900",
                    )}
                  >
                    <span className="truncate">{h.text}</span>
                    {isActive && <ChevronRight size={13} className="shrink-0 text-primary-500 ml-1" />}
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
