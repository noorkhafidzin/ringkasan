"use client";

import { useState } from "react";
import Link from "next/link";
import { TopBar } from "@/components/nav/top-bar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, RotateCcw, CheckCircle2, AlertCircle, HelpCircle } from "lucide-react";
import type { PerformanceAnalysis } from "@/app/actions/profile";
import { formatDate } from "@/lib/utils";

interface QuizzesViewProps {
  data: PerformanceAnalysis;
}

export function QuizzesView({ data }: QuizzesViewProps) {
  const [filter, setFilter] = useState<"all" | "passed" | "failed" | "unattempted">("all");

  const filteredItems = data.items.filter((item) => {
    if (filter === "passed") return item.status === "passed";
    if (filter === "failed") return item.status === "failed";
    if (filter === "unattempted") return item.status === "unattempted";
    return true;
  });

  const passedCount = data.items.filter((i) => i.status === "passed").length;
  const failedCount = data.items.filter((i) => i.status === "failed").length;
  const unattemptedCount = data.items.filter((i) => i.status === "unattempted").length;

  return (
    <>
      <TopBar title="Daftar Latihan Soal" />

      <div className="mx-auto max-w-lg p-4 flex flex-col gap-4">
        {/* Banner Kriteria Kelulusan */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">
                Kriteria Lolos Latihan
              </p>
              <p className="mt-0.5 text-sm text-gray-700">
                Nilai minimal <span className="font-bold text-primary-800">80% benar</span> untuk dinyatakan lolos pada tiap set latihan.
              </p>
            </div>
            <div className="rounded-lg bg-white px-2.5 py-1 text-center border border-blue-200 shrink-0">
              <span className="block text-lg font-bold text-primary-600">
                {data.passedQuizzes}/{data.totalQuizzes}
              </span>
              <span className="block text-[10px] text-gray-500 uppercase font-medium">Lolos</span>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors shrink-0 cursor-pointer ${
              filter === "all"
                ? "bg-gray-900 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            Semua ({data.totalQuizzes})
          </button>
          <button
            type="button"
            onClick={() => setFilter("passed")}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors shrink-0 cursor-pointer ${
              filter === "passed"
                ? "bg-green-700 text-white"
                : "bg-white text-green-700 border border-green-200 hover:bg-green-50"
            }`}
          >
            Lolos ({passedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("failed")}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors shrink-0 cursor-pointer ${
              filter === "failed"
                ? "bg-amber-600 text-white"
                : "bg-white text-amber-700 border border-amber-200 hover:bg-amber-50"
            }`}
          >
            Perlu Remidi ({failedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unattempted")}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors shrink-0 cursor-pointer ${
              filter === "unattempted"
                ? "bg-gray-700 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            Belum Dikerjakan ({unattemptedCount})
          </button>
        </div>

        {/* Daftar Quiz */}
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-gray-200 p-8 text-center text-sm text-gray-400">
            Tidak ada set latihan pada kategori ini.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredItems.map((quiz) => (
              <Card key={quiz.id} className="p-4 flex flex-col gap-3 hover:border-primary-200 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-semibold text-primary-600 uppercase tracking-wide">
                      {quiz.subjectName}
                    </span>
                    <h3 className="font-semibold text-gray-900 text-base leading-snug mt-0.5">
                      {quiz.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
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

                <div className="flex items-center justify-between border-t border-gray-100 pt-3 gap-2">
                  <span className="text-xs text-gray-400">
                    {quiz.latestDate ? `Terakhir: ${formatDate(quiz.latestDate)}` : "Belum ada riwayat"}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link href={`/quiz/${quiz.id}`}>
                      <Button variant="outline" size="sm">
                        Detail
                      </Button>
                    </Link>

                    <Link href={`/quiz/${quiz.id}/play`}>
                      <Button size="sm" className="gap-1.5 font-medium">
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
