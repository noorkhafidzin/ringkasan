"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Clock, BookOpen, ChevronLeft, ChevronRight, ListChecks } from "lucide-react";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/markdown/renderer";
import { SummaryToc } from "./summary-toc";
import { formatDate } from "@/lib/utils";

interface SummaryNavData {
  id: string;
  title: string;
}

interface SummaryReaderViewProps {
  summary: {
    id: string;
    subjectId: string;
    title: string;
    content: string;
    createdAt: Date;
  };
  subjectName: string;
  prevSummary: SummaryNavData | null;
  nextSummary: SummaryNavData | null;
  chapterIndex: number;
  totalChapters: number;
}

export function SummaryReaderView({
  summary,
  subjectName,
  prevSummary,
  nextSummary,
  chapterIndex,
  totalChapters,
}: SummaryReaderViewProps) {
  const [progress, setProgress] = useState(0);

  // Realtime reading progress calculation
  useEffect(() => {
    if (typeof window === "undefined") return;

    function handleScroll() {
      const scrollY = window.scrollY;
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll <= 0) {
        setProgress(100);
        return;
      }
      const pct = Math.min(100, Math.max(0, (scrollY / totalScroll) * 100));
      setProgress(Math.round(pct));
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Calculate estimated reading time
  const wordCount = summary.content.trim() ? summary.content.trim().split(/\s+/).length : 0;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 180));

  return (
    <>
      {/* Sticky TopBar with continuous reading progress and clear breadcrumb */}
      <TopBar
        title={summary.title}
        subtitle={subjectName}
        progress={progress}
        left={
          <Link href={`/s/${summary.subjectId}`}>
            <Button variant="ghost" size="icon-sm" aria-label={`Kembali ke ${subjectName}`}>
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
        right={
          <Link href={`/summary/${summary.id}/edit`}>
            <Button variant="ghost" size="icon-sm" aria-label="Edit ringkasan">
              <Pencil size={16} />
            </Button>
          </Link>
        }
      />

      <article className="mx-auto w-full max-w-2xl min-w-0 overflow-x-hidden p-4 pb-28">
        {/* Meta Bar at the top of the summary */}
        <div className="mb-6 rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <Link
              href={`/s/${summary.subjectId}`}
              className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 hover:bg-primary-100 transition-colors"
            >
              <BookOpen size={13} />
              <span>{subjectName}</span>
            </Link>

            {totalChapters > 1 && (
              <span className="text-xs font-medium text-gray-500">
                Materi {chapterIndex} dari {totalChapters}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
            <span className="inline-flex items-center gap-1 font-medium text-gray-700">
              <Clock size={13} className="text-gray-400" />
              ± {readMinutes} menit baca ({wordCount} kata)
            </span>
            <span>·</span>
            <span>{formatDate(summary.createdAt)}</span>
          </div>
        </div>

        {/* Markdown Rendered Content */}
        <MarkdownRenderer content={summary.content} className="prose-base" />

        {/* End of Summary Navigation Card */}
        <div className="mt-12 flex flex-col gap-4 border-t border-gray-200 pt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Navigasi Belajar
          </p>

          {/* Prev / Next Chapters */}
          {(prevSummary || nextSummary) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {prevSummary ? (
                <Link href={`/summary/${prevSummary.id}`} className="min-w-0">
                  <Card className="h-full p-3.5 hover:border-primary-200 hover:shadow-xs transition-all flex flex-col justify-between gap-1">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500">
                      <ChevronLeft size={13} /> Sebelumnya
                    </span>
                    <p className="truncate text-xs font-semibold text-gray-900 mt-0.5">
                      {prevSummary.title}
                    </p>
                  </Card>
                </Link>
              ) : (
                <div />
              )}

              {nextSummary ? (
                <Link href={`/summary/${nextSummary.id}`} className="min-w-0">
                  <Card className="h-full p-3.5 border-primary-200 bg-primary-50/40 hover:bg-primary-50/70 hover:border-primary-300 hover:shadow-xs transition-all flex flex-col justify-between gap-1 text-right">
                    <span className="inline-flex items-center justify-end gap-1 text-[11px] font-semibold text-primary-700">
                      Berikutnya <ChevronRight size={13} />
                    </span>
                    <p className="truncate text-xs font-semibold text-gray-900 mt-0.5">
                      {nextSummary.title}
                    </p>
                  </Card>
                </Link>
              ) : (
                <div />
              )}
            </div>
          )}

          {/* Return directly to subject list */}
          <Link href={`/s/${summary.subjectId}`}>
            <Button
              variant="outline"
              size="lg"
              className="w-full gap-2 text-xs font-medium min-h-[44px] cursor-pointer"
            >
              <ArrowLeft size={16} />
              Kembali ke Daftar Materi {subjectName}
            </Button>
          </Link>

          {/* Quick link to practice quizzes */}
          <Link href={`/s/${summary.subjectId}?tab=latihan`}>
            <Button
              variant="ghost"
              size="sm"
              className="w-full gap-2 text-xs text-primary-700 hover:text-primary-800 hover:bg-primary-50 min-h-[40px] cursor-pointer"
            >
              <ListChecks size={15} />
              Buka Latihan Soal {subjectName}
            </Button>
          </Link>
        </div>
      </article>

      {/* Floating TOC & Scroll to Top Widget */}
      <SummaryToc content={summary.content} />
    </>
  );
}
