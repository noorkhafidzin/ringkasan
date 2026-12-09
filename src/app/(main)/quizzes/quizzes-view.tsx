"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/nav/top-bar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, RotateCcw, CheckCircle2, AlertCircle, HelpCircle, ArrowRight, GraduationCap } from "lucide-react";
import type { PerformanceAnalysis } from "@/app/actions/profile";
import { formatDate } from "@/lib/utils";

interface QuizzesViewProps {
  data: PerformanceAnalysis;
}

export function QuizzesView({ data }: QuizzesViewProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>("all");

  const subjectList = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    for (const item of data.items) {
      const existing = map.get(item.subjectId);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.subjectId, {
          id: item.subjectId,
          name: item.subjectName,
          count: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [data.items]);

  const filteredItems = useMemo(() => {
    if (selectedSubject === "all") return data.items;
    return data.items.filter((item) => item.subjectId === selectedSubject);
  }, [data.items, selectedSubject]);

  return (
    <>
      <TopBar title="Daftar Latihan Soal" contentClassName="max-w-lg md:max-w-3xl" />

      <div className="mx-auto max-w-lg p-4 flex flex-col gap-4 md:max-w-3xl">
        {/* Filter Pills per Matkul / Mapel */}
        {subjectList.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0">
            <button
              type="button"
              onClick={() => setSelectedSubject("all")}
              className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                selectedSubject === "all"
                  ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              Semua ({data.totalQuizzes})
            </button>
            {subjectList.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubject(sub.id)}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                  selectedSubject === sub.id
                    ? "bg-primary-600 text-white"
                    : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                {sub.name} ({sub.count})
              </button>
            ))}
          </div>
        )}

        {/* Pintu masuk simulasi ujian */}
        <Link href="/exam" className="group">
          <Card className="flex items-center gap-3 border-primary-200 bg-primary-50/70 p-4 transition-colors hover:border-primary-300 hover:bg-primary-50 dark:border-primary-800 dark:bg-primary-950/30 dark:hover:border-primary-700 dark:hover:bg-primary-950/50">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white">
              <GraduationCap size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Simulasi Ujian
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Gabungkan beberapa latihan, kerjakan dengan waktu terbatas, lalu lihat nilainya.
              </p>
            </div>
            <ArrowRight
              size={18}
              className="shrink-0 text-primary-600 transition-transform group-hover:translate-x-0.5 dark:text-primary-400"
            />
          </Card>
        </Link>

        {/* Daftar Quiz */}
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-gray-200 p-8 text-center text-sm text-gray-400 dark:border-gray-800 dark:text-gray-500">
            Tidak ada set latihan pada kategori ini.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredItems.map((quiz) => (
              <Card key={quiz.id} className="p-4 flex flex-col gap-3 hover:border-primary-200 transition-colors dark:hover:border-primary-700">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-semibold text-primary-600 uppercase tracking-wide dark:text-primary-400">
                      {quiz.subjectName}
                    </span>
                    <h3 className="line-clamp-2 break-words [overflow-wrap:anywhere] font-semibold text-gray-900 text-base leading-snug mt-0.5 dark:text-gray-100">
                      {quiz.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 dark:text-gray-400">
                      {quiz.questionCount} soal · {quiz.totalAttempts} kali dicoba
                    </p>
                  </div>

                  {quiz.status === "passed" && (
                    <Badge variant="success" className="shrink-0 flex items-center gap-1 font-semibold">
                      <CheckCircle2 size={12} />
                      Lolos ({quiz.latestScore})
                    </Badge>
                  )}
                  {quiz.status === "failed" && (
                    <Badge variant="warning" className="shrink-0 flex items-center gap-1 font-semibold">
                      <AlertCircle size={12} />
                      Skor {quiz.latestScore} (&lt;80)
                    </Badge>
                  )}
                  {quiz.status === "unattempted" && (
                    <Badge variant="secondary" className="shrink-0 flex items-center gap-1">
                      <HelpCircle size={12} />
                      Belum
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-3 gap-2 dark:border-gray-800">
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    {quiz.latestDate ? `Terakhir: ${formatDate(quiz.latestDate)}` : "Belum ada riwayat"}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link href={`/quiz/${quiz.id}`}>
                      <Button variant="outline" size="sm" className="min-h-[38px]">
                        Detail
                      </Button>
                    </Link>

                    <Link href={`/quiz/${quiz.id}/play`}>
                      <Button size="sm" className="gap-1.5 font-medium min-h-[38px]">
                        {quiz.totalAttempts > 0 ? (
                          <>
                            <RotateCcw size={14} />
                            Ulangi
                          </>
                        ) : (
                          <>
                            <Play size={14} />
                            Mulai
                          </>
                        )}
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
