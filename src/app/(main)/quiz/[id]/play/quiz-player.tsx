"use client";

import { useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { submitAttempt } from "@/app/actions/quizzes";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Flag } from "lucide-react";

interface Question {
  id: string;
  bodyHtml: string;
  optionsHtml: string[];
}

interface QuizPlayerProps {
  quizId: string;
  quizTitle: string;
  questions: Question[];
  shuffle?: boolean;
}

const LETTERS = ["A", "B", "C", "D", "E"];
const STORAGE_KEY = (id: string) => `quiz_progress_${id}`;
const STORAGE_ORDER_KEY = (id: string) => `quiz_order_${id}`;

function shuffleQuestions<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

export function QuizPlayer({ quizId, quizTitle, questions, shuffle = true }: QuizPlayerProps) {
  const [items] = useState<Question[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const savedOrder = sessionStorage.getItem(STORAGE_ORDER_KEY(quizId));
        if (savedOrder) {
          const parsedIds = JSON.parse(savedOrder);
          if (Array.isArray(parsedIds) && parsedIds.length === questions.length) {
            const map = new Map(questions.map((q) => [q.id, q]));
            const restored = parsedIds.map((id) => map.get(id)).filter(Boolean) as Question[];
            if (restored.length === questions.length) {
              return restored;
            }
          }
        }
      } catch {}
    }

    const ordered = shuffle ? shuffleQuestions(questions) : [...questions];
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(STORAGE_ORDER_KEY(quizId), JSON.stringify(ordered.map((q) => q.id)));
      } catch {}
    }
    return ordered;
  });

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = sessionStorage.getItem(STORAGE_KEY(quizId));
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return {};
  });
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const q = items[current]!;
  const total = items.length;
  const answered = items.filter((qn) => answers[qn.id] != null).length;
  const unanswered = total - answered;

  // Persist to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY(quizId), JSON.stringify(answers));
    } catch {}
  }, [answers, quizId]);

  function select(idx: number) {
    setAnswers((prev) => ({ ...prev, [q.id]: idx }));
  }

  function handleSubmit() {
    if (unanswered > 0) {
      setShowConfirm(true);
    } else {
      doSubmit();
    }
  }

  function doSubmit() {
    startTransition(async () => {
      const formData = new FormData();
      for (const [qId, ans] of Object.entries(answers)) {
        if (ans != null) formData.set(`answer_${qId}`, String(ans));
      }
      formData.set("question_order", JSON.stringify(items.map((it) => it.id)));
      try {
        sessionStorage.removeItem(STORAGE_KEY(quizId));
        sessionStorage.removeItem(STORAGE_ORDER_KEY(quizId));
      } catch {}
      await submitAttempt(quizId, formData);
    });
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-sm px-4 h-14 flex items-center justify-between gap-3 dark:border-gray-800 dark:bg-gray-950/95">
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-xs text-gray-500 truncate dark:text-gray-400">{quizTitle}</span>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            Soal {current + 1} dari {total}
          </span>
        </div>

        <Button
          variant={answered === total ? "default" : "outline"}
          size="sm"
          onClick={handleSubmit}
          disabled={isPending}
          className={cn(
            "min-h-[38px] px-3 text-xs font-semibold gap-1.5 shrink-0 cursor-pointer",
            answered === total
              ? "bg-green-600 hover:bg-green-700 text-white border-transparent"
              : "text-gray-700 hover:bg-gray-100 border-gray-300 dark:text-gray-300 dark:hover:bg-gray-800 dark:border-gray-700",
          )}
        >
          <Flag size={14} />
          <span>Selesai ({answered}/{total})</span>
        </Button>
      </header>

      {/* Question Selector Strip */}
      <div className="bg-white border-b border-gray-200 px-4 py-2 overflow-x-auto scrollbar-none flex items-center gap-1.5 dark:border-gray-800 dark:bg-gray-900">
        {items.map((qn, i) => {
          const isAnswered = answers[qn.id] != null;
          const isCurrent = i === current;
          return (
            <button
              key={qn.id}
              type="button"
              onClick={() => setCurrent(i)}
              className={cn(
                "h-8 min-w-[32px] px-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer flex items-center justify-center border",
                isCurrent
                  ? "border-primary-600 bg-primary-600 text-white shadow-sm ring-2 ring-primary-200 dark:ring-primary-800"
                  : isAnswered
                  ? "border-green-300 bg-green-50 text-green-800 hover:bg-green-100 dark:border-green-800 dark:bg-green-950/50 dark:text-green-300 dark:hover:bg-green-900/50"
                  : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
              )}
              aria-label={`Pindah ke soal ${i + 1}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-gray-200 dark:bg-gray-800">
        <div
          className="h-1 bg-primary-500 transition-all dark:bg-primary-400"
          style={{ width: `${((current + 1) / total) * 100}%` }}
        />
      </div>

      {/* Question */}
      <main className="flex-1 mx-auto w-full max-w-lg p-4 flex flex-col gap-5 pb-32">
        <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-5 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-xs font-medium text-gray-500 mb-2 dark:text-gray-400">Soal {current + 1} dari {total}</p>
          <div dangerouslySetInnerHTML={{ __html: q.bodyHtml }} />
        </div>

        <div className="flex flex-col gap-3">
          {q.optionsHtml.map((optHtml, i) => {
            const selected = answers[q.id] === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => select(i)}
                className={cn(
                  "flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all min-h-[52px] cursor-pointer",
                  selected
                    ? "border-primary-500 bg-primary-50 shadow-sm dark:bg-primary-950/40"
                    : "border-gray-200 bg-white hover:border-primary-300 hover:bg-primary-50/50 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-primary-700 dark:hover:bg-primary-950/30",
                )}
              >
                <span className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  selected ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
                )}>
                  {LETTERS[i]}
                </span>
                <div
                  className="flex-1 text-sm text-gray-800 dark:text-gray-200"
                  dangerouslySetInnerHTML={{ __html: optHtml }}
                />
              </button>
            );
          })}
        </div>
      </main>

      {/* Bottom navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 border-t border-gray-200 backdrop-blur-sm px-4 py-3 safe-area-inset-bottom dark:border-gray-800 dark:bg-gray-950/95">
        <div className="mx-auto max-w-lg flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrent(Math.max(0, current - 1))}
            disabled={current === 0}
            className="min-h-[44px] px-3 gap-1 cursor-pointer"
            aria-label="Sebelumnya"
          >
            <ChevronLeft size={18} />
            <span className="hidden xs:inline">Sebelumnya</span>
          </Button>

          {current < total - 1 ? (
            <>
              <Button
                className="flex-1 min-h-[44px] gap-1 cursor-pointer"
                onClick={() => setCurrent(current + 1)}
              >
                Berikutnya
                <ChevronRight size={18} />
              </Button>

              <Button
                variant={answered === total ? "default" : "outline"}
                className={cn(
                  "min-h-[44px] px-3.5 font-semibold gap-1.5 cursor-pointer",
                  answered === total
                    ? "bg-green-600 hover:bg-green-700 text-white border-transparent"
                    : "text-gray-700 border-gray-300 hover:bg-gray-50 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-800",
                )}
                onClick={handleSubmit}
                disabled={isPending}
              >
                <Flag size={15} />
                <span>Selesai</span>
              </Button>
            </>
          ) : (
            <Button
              className={cn(
                "flex-1 min-h-[44px] font-semibold gap-1.5 cursor-pointer",
                answered === total
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-primary-600 hover:bg-primary-700 text-white",
              )}
              onClick={handleSubmit}
              disabled={isPending}
            >
              <Flag size={16} />
              Selesaikan Latihan ({answered}/{total})
            </Button>
          )}
        </div>
      </div>

      {/* Confirm dialog */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl flex flex-col gap-4 dark:bg-gray-900">
            <h2 className="font-semibold text-lg">Ada {unanswered} soal belum dijawab</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">Soal yang belum dijawab akan dianggap kosong dan tidak mendapat poin. Lanjutkan?</p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowConfirm(false)}>Kembali</Button>
              <Button variant="danger" onClick={() => { setShowConfirm(false); doSubmit(); }} disabled={isPending}>
                Ya, Selesai
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
