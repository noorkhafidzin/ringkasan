"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, CheckCircle2, XCircle, MinusCircle, ListFilter } from "lucide-react";
import { TopBar } from "@/components/nav/top-bar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface ReviewQuestionItem {
  no: number;
  id: string;
  bodyHtml: string;
  optionsHtml: string[];
  answerIndex: number;
  userAnswer: number | null;
  explanationHtml: string;
}

interface ReviewAllViewProps {
  attemptId: string;
  quizTitle: string;
  score: number;
  items: ReviewQuestionItem[];
  backHref?: string;
}

const LETTERS = ["A", "B", "C", "D", "E"];

export function ReviewAllView({
  attemptId,
  quizTitle,
  score,
  items,
  backHref,
}: ReviewAllViewProps) {
  const [activeNo, setActiveNo] = useState(1);
  const [showDrawer, setShowDrawer] = useState(false);
  const total = items.length;
  const correctCount = items.filter(
    (item) => item.userAnswer != null && item.userAnswer === item.answerIndex,
  ).length;
  const wrongCount = items.filter(
    (item) => item.userAnswer != null && item.userAnswer !== item.answerIndex,
  ).length;
  const emptyCount = total - correctCount - wrongCount;
  const isProgrammaticScroll = useRef(false);

  // Jump to hash if present on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    if (hash && hash.startsWith("#soal-")) {
      const num = parseInt(hash.replace("#soal-", ""), 10);
      if (!isNaN(num) && num >= 1 && num <= total) {
        setActiveNo(num);
        setTimeout(() => {
          document.getElementById(`soal-${num}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  }, [total]);

  // Track the question at the top of the reading area. One rAF-throttled scroll
  // listener stays correct at the end of the page, where a narrow observer band
  // would leave the highlight on the second-to-last question.
  useEffect(() => {
    if (typeof window === "undefined") return;

    let frame = 0;
    const offset = 96;

    const update = () => {
      frame = 0;
      if (isProgrammaticScroll.current) return;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

      if (atBottom) {
        setActiveNo((prev) => (prev === total ? prev : total));
        return;
      }

      let current = 1;
      for (let i = 1; i <= total; i++) {
        const el = document.getElementById(`soal-${i}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          current = i;
        } else {
          break;
        }
      }
      setActiveNo((prev) => (prev === current ? prev : current));
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [total]);

  function goTo(no: number) {
    if (no < 1 || no > total) return;
    setActiveNo(no);
    setShowDrawer(false);
    isProgrammaticScroll.current = true;

    const el = document.getElementById(`soal-${no}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 600);
  }

  return (
    <>
      <TopBar
        title={quizTitle}
        contentClassName="max-w-lg lg:max-w-5xl"
        left={
          <Link href={backHref ?? `/attempt/${attemptId}`}>
            <Button variant="ghost" size="icon-sm" aria-label="Kembali ke ringkasan hasil">
              <ArrowLeft size={18} />
            </Button>
          </Link>
        }
        right={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDrawer((prev) => !prev)}
            className="text-xs gap-1 font-medium min-h-[38px] lg:hidden"
          >
            <ListFilter size={15} />
            Daftar Soal
          </Button>
        }
      />

      {/* Grid Drawer for quick jump */}
      {showDrawer && (
        <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 lg:hidden">
          <div className="bg-white rounded-2xl w-full max-w-md p-5 flex flex-col gap-4 shadow-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <div>
                <h3 className="font-bold text-gray-900 text-sm dark:text-gray-100">Navigasi Pembahasan</h3>
                <p className="text-xs text-gray-500 mt-0.5 dark:text-gray-400">Pilih nomor untuk langsung menuju ke soal</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowDrawer(false)}>
                Tutup
              </Button>
            </div>

            <div className="grid grid-cols-5 gap-2 max-h-64 overflow-y-auto p-1">
              {items.map((item) => {
                const isCorrect = item.userAnswer != null && item.userAnswer === item.answerIndex;
                const isWrong = item.userAnswer != null && item.userAnswer !== item.answerIndex;
                const isCurrent = activeNo === item.no;

                return (
                  <button
                    key={item.no}
                    type="button"
                    onClick={() => goTo(item.no)}
                    className={cn(
                      "flex flex-col items-center justify-center rounded-xl p-2.5 text-xs font-bold transition-all min-h-[44px] cursor-pointer border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                      isCurrent && "ring-2 ring-primary-600 ring-offset-1",
                      isCorrect && "bg-green-50 text-green-700 border-green-200 hover:bg-green-100 dark:border-green-800 dark:bg-green-950/50 dark:text-green-300 dark:hover:bg-green-900/50",
                      isWrong && "bg-red-50 text-red-700 border-red-200 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-900/50",
                      !isCorrect && !isWrong && "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
                    )}
                  >
                    <span>#{item.no}</span>
                    <span className="text-[10px] font-normal">
                      {isCorrect ? "Benar" : isWrong ? "Salah" : "Kosong"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Content Container: All questions scrollable from top to bottom */}
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6 p-4 pb-28 lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start lg:gap-8 lg:px-4 lg:py-6">
        <div className="flex flex-col gap-6">
          <div className="rounded-xl bg-primary-50/70 border border-primary-200 p-3.5 flex items-center justify-between dark:border-primary-800 dark:bg-primary-950/30">
            <div>
              <p className="text-xs font-semibold text-primary-900 dark:text-primary-100">Pembahasan Lengkap</p>
              <p className="text-[11px] text-primary-700 mt-0.5 dark:text-primary-300">
                Skor akhir: <span className="font-bold">{score}</span> · {total} butir soal
              </p>
            </div>
            <Badge variant={score >= 80 ? "success" : "warning"} className="font-bold">
              {score >= 80 ? "Lolos" : "Belum Lolos"}
            </Badge>
          </div>

          {items.map((q) => {
            const isCorrect = q.userAnswer != null && q.userAnswer === q.answerIndex;
            const isWrong = q.userAnswer != null && q.userAnswer !== q.answerIndex;
            const isEmpty = q.userAnswer == null;

            return (
              <Card
                key={q.id}
                id={`soal-${q.no}`}
                className={cn(
                  "scroll-mt-16 p-4 sm:p-5 flex flex-col gap-4 border transition-all",
                  activeNo === q.no
                    ? "border-primary-300 shadow-sm dark:border-primary-700"
                    : "border-gray-200 dark:border-gray-800",
                )}
              >
                {/* Question Header & Status */}
                <div className="flex items-center justify-between border-b border-gray-100 pb-3 gap-2 dark:border-gray-800">
                  <span className="inline-flex items-center justify-center font-bold text-xs bg-gray-100 text-gray-800 rounded-lg px-2.5 py-1 dark:bg-gray-800 dark:text-gray-200">
                    Soal #{q.no}
                  </span>

                  <div
                    className={cn(
                      "flex items-center gap-1.5 text-xs font-semibold rounded-lg px-2.5 py-1",
                      isCorrect && "bg-green-50 text-green-700 border border-green-200 dark:border-green-800 dark:bg-green-950/50 dark:text-green-300",
                      isWrong && "bg-red-50 text-red-700 border border-red-200 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300",
                      isEmpty && "bg-gray-100 text-gray-600 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
                    )}
                  >
                    {isCorrect && (
                      <>
                        <CheckCircle2 size={14} className="text-green-600 dark:text-green-400" />
                        Jawaban Benar
                      </>
                    )}
                    {isWrong && (
                      <>
                        <XCircle size={14} className="text-red-500 dark:text-red-400" />
                        Jawaban Salah
                      </>
                    )}
                    {isEmpty && (
                      <>
                        <MinusCircle size={14} className="text-gray-400 dark:text-gray-500" />
                        Tidak Dijawab
                      </>
                    )}
                  </div>
                </div>

                {/* Question Body */}
                <div
                  className="text-sm text-gray-900 leading-relaxed dark:text-gray-100"
                  dangerouslySetInnerHTML={{ __html: q.bodyHtml }}
                />

                {/* Options */}
                <div className="flex flex-col gap-2 pt-1">
                  {q.optionsHtml.map((optHtml, i) => {
                    const isAnswer = i === q.answerIndex;
                    const isUserAns = q.userAnswer === i;

                    return (
                      <div
                        key={i}
                        className={cn(
                          "flex items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors",
                          isAnswer && "border-green-500 bg-green-50/70 dark:bg-green-950/40",
                          !isAnswer && isUserAns && "border-red-400 bg-red-50/70 dark:bg-red-950/40",
                          !isAnswer && !isUserAns && "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                            isAnswer && "bg-green-600 text-white",
                            !isAnswer && isUserAns && "bg-red-500 text-white",
                            !isAnswer && !isUserAns && "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
                          )}
                        >
                          {LETTERS[i]}
                        </span>
                        <div className="flex-1 min-w-0 pt-0.5">
                          <div dangerouslySetInnerHTML={{ __html: optHtml }} />
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {isAnswer && (
                              <span className="text-[11px] font-semibold text-green-800 bg-green-100/80 rounded px-1.5 py-0.5 dark:bg-green-900/60 dark:text-green-200">
                                Kunci Jawaban
                              </span>
                            )}
                            {isUserAns && (
                              <span
                                className={cn(
                                  "text-[11px] font-semibold rounded px-1.5 py-0.5",
                                  isCorrect
                                    ? "text-green-800 bg-green-200/80 dark:bg-green-900/60 dark:text-green-200"
                                    : "text-red-800 bg-red-100/80 dark:bg-red-900/60 dark:text-red-200",
                                )}
                              >
                                Pilihanmu
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pembahasan / Explanation */}
                {q.explanationHtml ? (
                  <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 dark:border-amber-800 dark:bg-amber-950/30">
                    <p className="text-xs font-bold text-amber-800 uppercase tracking-wide mb-1.5 dark:text-amber-300">
                      Pembahasan
                    </p>
                    <div
                      className="text-sm text-gray-800 leading-relaxed dark:text-gray-200"
                      dangerouslySetInnerHTML={{ __html: q.explanationHtml }}
                    />
                  </div>
                ) : (
                  <div className="rounded-xl bg-gray-50 border border-gray-200 p-3.5 text-xs text-gray-400 italic dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-500">
                    Tidak ada pembahasan untuk butir soal ini.
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Desktop review panel */}
        <aside
          aria-label="Navigasi pembahasan"
          className="hidden lg:sticky lg:top-20 lg:flex lg:max-h-[calc(100vh-6rem)] lg:self-start lg:flex-col lg:gap-4 lg:overflow-y-auto lg:rounded-2xl lg:border lg:border-gray-200 lg:bg-white lg:p-4 lg:shadow-sm dark:lg:border-gray-800 dark:lg:bg-gray-900"
        >
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Skor akhir</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-2xl font-bold leading-none text-gray-900 dark:text-gray-100">
                {score}
              </span>
              <Badge variant={score >= 80 ? "success" : "warning"} className="font-bold">
                {score >= 80 ? "Lolos" : "Belum Lolos"}
              </Badge>
            </div>
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{total} butir soal</p>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {items.map((item) => {
              const isCorrect = item.userAnswer != null && item.userAnswer === item.answerIndex;
              const isWrong = item.userAnswer != null && item.userAnswer !== item.answerIndex;
              const isCurrent = activeNo === item.no;

              return (
                <button
                  key={item.no}
                  type="button"
                  onClick={() => goTo(item.no)}
                  aria-label={`Pindah ke soal ${item.no}`}
                  aria-current={isCurrent ? "true" : undefined}
                  className={cn(
                    "flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                    isCurrent && "ring-2 ring-primary-500 ring-offset-1 dark:ring-offset-gray-900",
                    isCorrect &&
                      "border-green-300 bg-green-50 text-green-700 hover:bg-green-100 dark:border-green-800 dark:bg-green-950/50 dark:text-green-300 dark:hover:bg-green-900/50",
                    isWrong &&
                      "border-red-300 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-900/50",
                    !isCorrect &&
                      !isWrong &&
                      "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
                  )}
                >
                  {item.no}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-1.5 border-t border-gray-100 pt-3 text-[11px] text-gray-500 dark:border-gray-800 dark:text-gray-400">
            <span className="flex items-center justify-between">
              <span>Benar</span>
              <span className="font-semibold text-green-700 dark:text-green-300">{correctCount}</span>
            </span>
            <span className="flex items-center justify-between">
              <span>Salah</span>
              <span className="font-semibold text-red-700 dark:text-red-300">{wrongCount}</span>
            </span>
            <span className="flex items-center justify-between">
              <span>Kosong</span>
              <span className="font-semibold text-gray-700 dark:text-gray-300">{emptyCount}</span>
            </span>
          </div>
        </aside>
      </div>

      {/* Floating Bottom Nav for Faster Navigation (Previous / Next) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 border-t border-gray-200 backdrop-blur-md px-4 py-2.5 shadow-lg dark:border-gray-800 dark:bg-gray-950/95 lg:hidden">
        <div className="mx-auto max-w-lg flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => goTo(activeNo - 1)}
            disabled={activeNo <= 1}
            className="flex-1 min-h-[44px] gap-1 font-medium text-xs cursor-pointer"
          >
            <ChevronLeft size={16} />
            Sebelumnya
          </Button>

          <button
            type="button"
            onClick={() => setShowDrawer(true)}
            className="min-h-[44px] px-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 flex flex-col items-center justify-center shrink-0 cursor-pointer dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
          >
            <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
              Soal {activeNo} / {total}
            </span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400">Pilih Soal</span>
          </button>

          <Button
            type="button"
            size="sm"
            onClick={() => goTo(activeNo + 1)}
            disabled={activeNo >= total}
            className="flex-1 min-h-[44px] gap-1 font-medium text-xs cursor-pointer"
          >
            Berikutnya
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>
    </>
  );
}
