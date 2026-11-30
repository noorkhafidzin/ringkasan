"use client";

import { useState, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { submitAttempt } from "@/app/actions/quizzes";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { MarkdownRenderer } from "@/components/markdown/renderer";

interface Question {
  id: string;
  body: string;
  options: string[];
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
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-sm px-4 h-14 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-xs text-gray-400">{quizTitle}</span>
          <span className="text-sm font-semibold">{current + 1} / {total}</span>
        </div>
        <div className="flex gap-1">
          {items.map((qn, i) => (
            <button
              key={qn.id}
              onClick={() => setCurrent(i)}
              className={cn(
                "h-6 w-6 rounded text-xs font-medium transition-colors",
                i === current
                  ? "bg-primary-600 text-white"
                  : answers[qn.id] != null
                  ? "bg-green-200 text-green-800"
                  : "bg-gray-200 text-gray-500",
              )}
              aria-label={`Soal ${i + 1}`}
            />
          ))}
        </div>
      </header>

      {/* Progress bar */}
      <div className="h-1 bg-gray-200">
        <div
          className="h-1 bg-primary-500 transition-all"
          style={{ width: `${((current + 1) / total) * 100}%` }}
        />
      </div>

      {/* Question */}
      <main className="flex-1 mx-auto w-full max-w-lg p-4 flex flex-col gap-5 pb-32">
        <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-5">
          <p className="text-sm text-gray-400 mb-2">Soal {current + 1}</p>
          <MarkdownRenderer content={q.body} />
        </div>

        <div className="flex flex-col gap-3">
          {q.options.map((opt, i) => {
            const selected = answers[q.id] === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => select(i)}
                className={cn(
                  "flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all min-h-[52px]",
                  selected
                    ? "border-primary-500 bg-primary-50 shadow-sm"
                    : "border-gray-200 bg-white hover:border-primary-300 hover:bg-primary-50/50",
                )}
              >
                <span className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  selected ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-600",
                )}>
                  {LETTERS[i]}
                </span>
                <div className="flex-1 text-sm text-gray-800">
                  <MarkdownRenderer content={opt} inline />
                </div>
              </button>
            );
          })}
        </div>
      </main>

      {/* Bottom navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 border-t border-gray-200 backdrop-blur-sm px-4 py-3 flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setCurrent(Math.max(0, current - 1))}
          disabled={current === 0}
          aria-label="Sebelumnya"
        >
          <ChevronLeft size={20} />
        </Button>

        {current < total - 1 ? (
          <Button className="flex-1" onClick={() => setCurrent(current + 1)}>
            Berikutnya
            <ChevronRight size={16} />
          </Button>
        ) : (
          <Button className="flex-1" onClick={handleSubmit} disabled={isPending}>
            <Flag size={16} />
            Selesai
          </Button>
        )}
      </div>

      {/* Confirm dialog */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl flex flex-col gap-4">
            <h2 className="font-semibold text-lg">Ada {unanswered} soal belum dijawab</h2>
            <p className="text-sm text-gray-600">Soal yang belum dijawab akan dianggap kosong dan tidak mendapat poin. Lanjutkan?</p>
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
