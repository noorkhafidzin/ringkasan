"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { TopBar } from "@/components/nav/top-bar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { startExam } from "@/app/actions/exam";
import { distributeExamCounts } from "@/lib/exam";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  Check,
  Clock,
  GraduationCap,
  ListChecks,
  Play,
  Shuffle,
} from "lucide-react";

export interface ExamQuizOption {
  id: string;
  title: string;
  subjectId: string;
  subjectName: string;
  questionCount: number;
}

interface ExamSetupViewProps {
  quizzes: ExamQuizOption[];
}

const QUESTION_COUNTS = [30, 35, 45, 50] as const;
const DURATIONS = [
  { value: 60, label: "60 menit" },
  { value: 90, label: "90 menit" },
  { value: 120, label: "120 menit" },
] as const;

export function ExamSetupView({ quizzes }: ExamSetupViewProps) {
  const [questionCount, setQuestionCount] = useState<number>(30);
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    () => quizzes[0]?.subjectId ?? "",
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const subjectGroups = useMemo(() => {
    const map = new Map<string, { id: string; name: string; items: ExamQuizOption[] }>();
    for (const quiz of quizzes) {
      const existing = map.get(quiz.subjectId);
      if (existing) {
        existing.items.push(quiz);
      } else {
        map.set(quiz.subjectId, {
          id: quiz.subjectId,
          name: quiz.subjectName,
          items: [quiz],
        });
      }
    }
    return Array.from(map.values());
  }, [quizzes]);

  const activeSubject =
    subjectGroups.find((subject) => subject.id === selectedSubjectId) ?? subjectGroups[0] ?? null;
  const activeSubjectId = activeSubject?.id ?? "";
  const subjectQuizzes = activeSubject?.items ?? [];

  const selectedQuizzes = useMemo(
    () => subjectQuizzes.filter((quiz) => selectedIds.has(quiz.id)),
    [subjectQuizzes, selectedIds],
  );

  const availableCount = selectedQuizzes.reduce((sum, quiz) => sum + quiz.questionCount, 0);

  const distribution = useMemo(
    () =>
      distributeExamCounts(
        selectedQuizzes.map((quiz) => quiz.questionCount),
        questionCount,
      ),
    [selectedQuizzes, questionCount],
  );

  const plannedItems = useMemo(() => {
    if (!distribution) return [];
    return selectedQuizzes
      .map((quiz, index) => ({ ...quiz, take: distribution[index] ?? 0 }))
      .filter((quiz) => quiz.take > 0);
  }, [selectedQuizzes, distribution]);

  const allSelected =
    subjectQuizzes.length > 0 && subjectQuizzes.every((quiz) => selectedIds.has(quiz.id));
  const enoughQuestions = availableCount >= questionCount;
  const canStart = selectedIds.size > 0 && enoughQuestions && !isPending;

  function selectSubject(id: string) {
    if (id === activeSubjectId) return;
    setSelectedSubjectId(id);
    setSelectedIds(new Set());
    setError(null);
  }

  function toggleQuiz(id: string) {
    setError(null);
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function selectAll() {
    setError(null);
    setSelectedIds((previous) => {
      const next = new Set(previous);
      for (const quiz of subjectQuizzes) next.add(quiz.id);
      return next;
    });
  }

  function clearSelection() {
    setError(null);
    setSelectedIds((previous) => {
      const next = new Set(previous);
      for (const quiz of subjectQuizzes) next.delete(quiz.id);
      return next;
    });
  }

  function handleStart() {
    if (!canStart) return;
    setError(null);

    startTransition(async () => {
      const formData = new FormData();
      formData.set("questionCount", String(questionCount));
      formData.set("durationMinutes", String(durationMinutes));
      for (const id of selectedIds) formData.append("quizIds", id);

      const result = await startExam(formData);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <>
      <TopBar
        title="Simulasi Ujian"
        subtitle="Latihan gabungan dengan waktu terbatas"
        contentClassName="max-w-lg md:max-w-3xl"
        left={
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
            <GraduationCap size={20} />
          </span>
        }
      />

      <div className="mx-auto flex max-w-lg flex-col gap-4 p-4 md:max-w-3xl">
        <div className="rounded-2xl border border-primary-200 bg-primary-50/70 p-4 dark:border-primary-800 dark:bg-primary-950/30">
          <h2 className="flex items-center gap-2 text-sm font-bold text-primary-900 dark:text-primary-100">
            <Shuffle size={16} />
            Cara kerja simulasi
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-primary-800/90 dark:text-primary-200/90">
            <li>Ujian disusun dari latihan pada satu mata kuliah.</li>
            <li>Soal diambil acak dari setiap latihan yang kamu pilih.</li>
            <li>Jumlah soal dibagi sedapat mungkin rata antar latihan terpilih.</li>
            <li>Waktu berjalan sejak ujian dimulai dan jawaban dikumpulkan otomatis saat waktu habis.</li>
            <li>Nilai, jumlah benar, dan riwayat ujian tersimpan di profil.</li>
          </ul>
        </div>

        {quizzes.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center dark:border-gray-800">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Belum ada set latihan yang memiliki soal.
            </p>
            <Link href="/" className="mt-3 inline-block">
              <Button size="sm" variant="outline">
                Kembali ke Ringkasan
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                  1
                </span>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Jumlah Soal
                </h2>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {QUESTION_COUNTS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => {
                      setQuestionCount(count);
                      setError(null);
                    }}
                    aria-pressed={questionCount === count}
                    className={cn(
                      "min-h-[48px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer",
                      questionCount === count
                        ? "border-primary-600 bg-primary-600 text-white shadow-sm"
                        : "border-gray-200 bg-white text-gray-700 hover:border-primary-300 hover:bg-primary-50/50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-primary-700 dark:hover:bg-primary-950/30",
                    )}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                  2
                </span>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Waktu Ujian
                </h2>
                <Clock size={15} className="text-gray-400 dark:text-gray-500" />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {DURATIONS.map((duration) => (
                  <button
                    key={duration.value}
                    type="button"
                    onClick={() => {
                      setDurationMinutes(duration.value);
                      setError(null);
                    }}
                    aria-pressed={durationMinutes === duration.value}
                    className={cn(
                      "min-h-[48px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer",
                      durationMinutes === duration.value
                        ? "border-primary-600 bg-primary-600 text-white shadow-sm"
                        : "border-gray-200 bg-white text-gray-700 hover:border-primary-300 hover:bg-primary-50/50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-primary-700 dark:hover:bg-primary-950/30",
                    )}
                  >
                    {duration.label}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                    3
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Pilih Latihan
                    </h2>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      Pilih satu mata kuliah, lalu tentukan latihan yang diujikan.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={allSelected ? clearSelection : selectAll}
                  className="min-h-[44px] shrink-0 rounded-lg px-2.5 text-xs font-semibold text-primary-700 hover:bg-primary-50 cursor-pointer dark:text-primary-300 dark:hover:bg-primary-950/40"
                >
                  {allSelected ? "Kosongkan" : "Pilih semua"}
                </button>
              </div>

              <div
                role="tablist"
                aria-label="Pilih mata kuliah"
                className="mt-3 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0"
              >
                {subjectGroups.map((subject) => {
                  const isActive = subject.id === activeSubjectId;
                  return (
                    <button
                      key={subject.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectSubject(subject.id)}
                      className={cn(
                        "min-h-[44px] shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
                        isActive
                          ? "bg-primary-600 text-white"
                          : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800",
                      )}
                    >
                      {subject.name} ({subject.items.length})
                    </button>
                  );
                })}
              </div>

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {activeSubject ? (
                  <>
                    {selectedQuizzes.length} dari {subjectQuizzes.length} latihan dipilih di{" "}
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {activeSubject.name}
                    </span>{" "}
                    · {availableCount} soal tersedia
                  </>
                ) : (
                  "Belum ada mata kuliah dengan latihan yang memiliki soal."
                )}
              </p>

              <div className="mt-3 flex flex-col gap-2">
                {subjectQuizzes.map((quiz) => {
                  const selected = selectedIds.has(quiz.id);
                  return (
                    <label
                      key={quiz.id}
                      className={cn(
                        "flex min-h-[56px] cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                        selected
                          ? "border-primary-400 bg-primary-50/60 dark:border-primary-700 dark:bg-primary-950/30"
                          : "border-gray-200 bg-white hover:border-primary-300 hover:bg-primary-50/40 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-primary-700 dark:hover:bg-primary-950/20",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2",
                          selected
                            ? "border-primary-600 bg-primary-600 text-white"
                            : "border-gray-300 bg-white text-transparent dark:border-gray-600 dark:bg-gray-900",
                        )}
                      >
                        <Check size={13} strokeWidth={3} />
                      </span>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleQuiz(quiz.id)}
                        className="sr-only"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium leading-snug text-gray-900 line-clamp-2 break-words [overflow-wrap:anywhere] dark:text-gray-100">
                          {quiz.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
                          {quiz.questionCount} soal
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </Card>

            <Card className="border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Ringkasan ujian</p>
                  <p className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {activeSubject ? `${activeSubject.name} · ` : ""}
                    {questionCount} soal · {durationMinutes} menit
                  </p>
                </div>
                <span className="flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  <ListChecks size={13} />
                  {selectedIds.size} latihan
                </span>
              </div>

              {selectedIds.size === 0 ? (
                <p className="mt-3 rounded-lg bg-gray-50 p-3 text-xs text-gray-500 dark:bg-gray-800/60 dark:text-gray-400">
                  Pilih minimal satu latihan pada mata kuliah ini untuk menyusun soal ujian.
                </p>
              ) : !enoughQuestions ? (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>
                    Latihan terpilih hanya menyediakan {availableCount} soal, sedangkan ujian membutuhkan{" "}
                    {questionCount} soal. Pilih lebih banyak latihan pada mata kuliah ini atau
                    kurangi jumlah soal.
                  </span>
                </div>
              ) : (
                <div className="mt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                    Perkiraan pembagian soal
                  </p>
                  <div className="mt-1.5 flex flex-col gap-1">
                    {plannedItems.map((quiz) => (
                      <div
                        key={quiz.id}
                        className="flex items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-400"
                      >
                        <span className="min-w-0 truncate">{quiz.title}</span>
                        <span className="shrink-0 font-semibold text-gray-900 dark:text-gray-100">
                          {quiz.take} soal
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="button"
                size="lg"
                onClick={handleStart}
                disabled={!canStart}
                className="mt-4 w-full min-h-[52px] gap-2 font-semibold"
              >
                <Play size={17} />
                {isPending ? "Menyiapkan soal…" : "Mulai Ujian"}
              </Button>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
