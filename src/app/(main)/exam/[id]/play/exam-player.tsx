"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { submitExam } from "@/app/actions/exam";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Clock, Flag } from "lucide-react";

interface Question {
  id: string;
  bodyHtml: string;
  optionsHtml: string[];
}

interface ExamPlayerProps {
  examId: string;
  questions: Question[];
  initialRemainingSeconds: number;
  durationMinutes: number;
}

const LETTERS = ["A", "B", "C", "D", "E"];
const STORAGE_KEY = (id: string) => `exam_progress_${id}`;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function ExamPlayer({
  examId,
  questions,
  initialRemainingSeconds,
  durationMinutes,
}: ExamPlayerProps) {
  const [items] = useState<Question[]>(questions);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [restored, setRestored] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [remaining, setRemaining] = useState(initialRemainingSeconds);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const answersRef = useRef(answers);
  const submittedRef = useRef(false);
  const doSubmitRef = useRef<() => void>(() => {});

  useIsomorphicLayoutEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY(examId));
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, number | null>;
        answersRef.current = parsed;
        setAnswers(parsed);
      }
    } catch {}
    setRestored(true);
  }, [examId]);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(STORAGE_KEY(examId), JSON.stringify(answers));
    } catch {}
  }, [answers, examId, restored]);

  useEffect(() => {
    const deadline = Date.now() + initialRemainingSeconds * 1000;

    function tick() {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) doSubmitRef.current();
    }

    tick();
    const interval = window.setInterval(tick, 500);
    return () => window.clearInterval(interval);
  }, [initialRemainingSeconds]);

  const q = items[current]!;
  const total = items.length;
  const answered = items.filter((item) => answers[item.id] != null).length;
  const unanswered = total - answered;
  const urgent = remaining <= 5 * 60;

  function select(index: number) {
    setAnswers((previous) => {
      const next = { ...previous, [q.id]: index };
      answersRef.current = next;
      return next;
    });
  }

  function handleSubmit() {
    if (unanswered > 0) {
      setShowConfirm(true);
    } else {
      doSubmit();
    }
  }

  function doSubmit() {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setShowConfirm(false);
    setSubmitError(null);

    startTransition(async () => {
      const formData = new FormData();
      for (const [questionId, answer] of Object.entries(answersRef.current)) {
        if (answer != null) formData.set(`answer_${questionId}`, String(answer));
      }

      try {
        sessionStorage.removeItem(STORAGE_KEY(examId));
      } catch {}

      const result = await submitExam(examId, formData);
      if (result?.error) {
        setSubmitError(result.error);
      }
    });
  }

  doSubmitRef.current = doSubmit;

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/95">
        <div className="mx-auto flex h-14 w-full max-w-lg items-center justify-between gap-2 px-3 sm:px-4 lg:max-w-5xl">
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-xs text-gray-500 dark:text-gray-400">
              Simulasi Ujian · {durationMinutes} menit
            </span>
            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Soal {current + 1} dari {total}
            </span>
          </div>

          <span
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-bold tabular-nums",
              urgent
                ? "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300"
                : "border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200",
            )}
            aria-label={`Sisa waktu ${formatTime(remaining)}`}
          >
            <Clock size={15} />
            {formatTime(remaining)}
          </span>

          <Button
            variant={answered === total ? "default" : "outline"}
            size="sm"
            onClick={handleSubmit}
            disabled={isPending}
            aria-label="Selesaikan ujian"
            className={cn(
              "min-h-[44px] shrink-0 cursor-pointer gap-1.5 px-2.5 text-xs font-semibold",
              answered === total
                ? "border-transparent bg-green-600 text-white hover:bg-green-700"
                : "border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800",
            )}
          >
            <Flag size={14} />
            <span className="hidden sm:inline">Selesai</span>
          </Button>
        </div>
      </header>

      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-gray-200 bg-white px-4 py-2 scrollbar-none dark:border-gray-800 dark:bg-gray-900 lg:hidden">
        {items.map((item, index) => {
          const isAnswered = answers[item.id] != null;
          const isCurrent = index === current;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrent(index)}
              className={cn(
                "flex h-11 min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg border px-2 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                isCurrent
                  ? "border-primary-600 bg-primary-600 text-white shadow-sm ring-2 ring-primary-200 dark:ring-primary-800"
                  : isAnswered
                    ? "border-green-300 bg-green-50 text-green-800 hover:bg-green-100 dark:border-green-800 dark:bg-green-950/50 dark:text-green-300 dark:hover:bg-green-900/50"
                    : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
              )}
              aria-label={`Pindah ke soal ${index + 1}`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div className="h-1 bg-gray-200 dark:bg-gray-800 lg:hidden">
        <div
          className="h-1 bg-primary-500 transition-all dark:bg-primary-400"
          style={{ width: `${((current + 1) / total) * 100}%` }}
        />
      </div>

      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start lg:gap-8 lg:px-4 lg:py-6">
        <div className="mx-auto flex w-full max-w-lg flex-col gap-5 p-4 pb-32 lg:mx-0 lg:max-w-none lg:p-0 lg:pb-8">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <p className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">
              Soal {current + 1} dari {total}
            </p>
            <div dangerouslySetInnerHTML={{ __html: q.bodyHtml }} />
          </div>

          <div className="flex flex-col gap-3">
            {q.optionsHtml.map((optionHtml, index) => {
              const selected = answers[q.id] === index;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => select(index)}
                  className={cn(
                    "flex min-h-[52px] cursor-pointer items-start gap-3 rounded-xl border-2 p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                    selected
                      ? "border-primary-500 bg-primary-50 shadow-sm dark:bg-primary-950/40"
                      : "border-gray-200 bg-white hover:border-primary-300 hover:bg-primary-50/50 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-primary-700 dark:hover:bg-primary-950/30",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                      selected
                        ? "bg-primary-600 text-white"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
                    )}
                  >
                    {LETTERS[index]}
                  </span>
                  <div
                    className="flex-1 min-w-0 pt-1.5 text-sm text-gray-800 dark:text-gray-200"
                    dangerouslySetInnerHTML={{ __html: optionHtml }}
                  />
                </button>
              );
            })}
          </div>

          {submitError && (
            <div className="flex flex-col gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
              <span>{submitError}</span>
              <button
                type="button"
                onClick={() => {
                  submittedRef.current = false;
                  doSubmit();
                }}
                disabled={isPending}
                className="self-start rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {isPending ? "Mengirim…" : "Coba kirim ulang"}
              </button>
            </div>
          )}
        </div>

        <aside
          aria-label="Navigasi soal"
          className="hidden lg:sticky lg:top-20 lg:flex lg:max-h-[calc(100vh-6rem)] lg:self-start lg:flex-col lg:gap-4 lg:overflow-y-auto lg:rounded-2xl lg:border lg:border-gray-200 lg:bg-white lg:p-4 lg:shadow-sm dark:lg:border-gray-800 dark:lg:bg-gray-900"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Sisa waktu</p>
              <p
                className={cn(
                  "text-lg font-bold tabular-nums",
                  urgent ? "text-red-600 dark:text-red-400" : "text-gray-900 dark:text-gray-100",
                )}
              >
                {formatTime(remaining)}
              </p>
            </div>
            <Clock size={20} className={urgent ? "text-red-500" : "text-gray-400"} />
          </div>

          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Progress</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {answered} dari {total} soal dijawab
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
              <div
                className="h-1.5 rounded-full bg-primary-500 transition-all dark:bg-primary-400"
                style={{ width: `${(answered / total) * 100}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {items.map((item, index) => {
              const isAnswered = answers[item.id] != null;
              const isCurrent = index === current;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrent(index)}
                  aria-label={`Pindah ke soal ${index + 1}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className={cn(
                    "flex h-11 cursor-pointer items-center justify-center rounded-lg border text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
                    isCurrent
                      ? "border-primary-600 bg-primary-600 text-white shadow-sm"
                      : isAnswered
                        ? "border-green-300 bg-green-50 text-green-800 hover:bg-green-100 dark:border-green-800 dark:bg-green-950/50 dark:text-green-300 dark:hover:bg-green-900/50"
                        : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
                  )}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setCurrent(Math.max(0, current - 1))}
                disabled={current === 0}
                className="min-h-[44px] flex-1 cursor-pointer gap-1 px-2"
              >
                <ChevronLeft size={16} />
                Sebelumnya
              </Button>
              <Button
                onClick={() => setCurrent(Math.min(total - 1, current + 1))}
                disabled={current === total - 1}
                className="min-h-[44px] flex-1 cursor-pointer gap-1 px-2"
              >
                Berikutnya
                <ChevronRight size={16} />
              </Button>
            </div>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              className={cn(
                "min-h-[44px] cursor-pointer gap-1.5 font-semibold",
                answered === total
                  ? "border-transparent bg-green-600 text-white hover:bg-green-700"
                  : "border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800",
              )}
              variant={answered === total ? "default" : "outline"}
            >
              <Flag size={15} />
              Selesaikan ({answered}/{total})
            </Button>
          </div>
        </aside>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur-sm safe-area-inset-bottom dark:border-gray-800 dark:bg-gray-950/95 lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrent(Math.max(0, current - 1))}
            disabled={current === 0}
            className="min-h-[44px] cursor-pointer gap-1 px-3"
            aria-label="Sebelumnya"
          >
            <ChevronLeft size={18} />
            <span className="hidden xs:inline">Sebelumnya</span>
          </Button>

          {current < total - 1 ? (
            <>
              <Button
                className="min-h-[44px] flex-1 cursor-pointer gap-1"
                onClick={() => setCurrent(current + 1)}
              >
                Berikutnya
                <ChevronRight size={18} />
              </Button>

              <Button
                variant={answered === total ? "default" : "outline"}
                className={cn(
                  "min-h-[44px] cursor-pointer gap-1.5 px-3.5 font-semibold",
                  answered === total
                    ? "border-transparent bg-green-600 text-white hover:bg-green-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800",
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
                "min-h-[44px] flex-1 cursor-pointer gap-1.5 font-semibold",
                answered === total
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "bg-primary-600 text-white hover:bg-primary-700",
              )}
              onClick={handleSubmit}
              disabled={isPending}
            >
              <Flag size={16} />
              Selesaikan Ujian ({answered}/{total})
            </Button>
          )}
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
            <h2 className="text-lg font-semibold">Ada {unanswered} soal belum dijawab</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Soal yang belum dijawab dianggap kosong dan tidak mendapat poin. Sisa waktu{" "}
              {formatTime(remaining)}. Lanjutkan mengumpulkan?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowConfirm(false)}>
                Kembali
              </Button>
              <Button variant="danger" onClick={doSubmit} disabled={isPending}>
                Ya, Selesai
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
