"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  FileQuestion,
  KeyRound,
  Printer,
} from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const OPTIONS = [
  {
    id: "questions",
    label: "Soal saja",
    description: "Untuk latihan mandiri tanpa bocoran jawaban.",
    icon: FileQuestion,
    recommended: false,
  },
  {
    id: "key",
    label: "Soal + kunci jawaban",
    description:
      "Paling hemat kertas. Soal dulu, kunci ringkas di halaman akhir.",
    icon: KeyRound,
    recommended: true,
  },
  {
    id: "explanations",
    label: "Soal + pembahasan",
    description:
      "Untuk review dan SKS. Kunci ditandai dan pembahasan tampil di tiap soal.",
    icon: BookOpenCheck,
    recommended: false,
  },
] as const;

export function QuizPrintMenu({ quizId }: { quizId: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Cetak latihan"
        onClick={() => setOpen(true)}
      >
        <Printer size={16} />
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Cetak Latihan"
      >
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Pilih isi cetakan. Kunci jawaban diletakkan di halaman akhir agar
          tidak terlihat saat mengerjakan.
        </p>

        <div className="flex flex-col gap-2">
          {OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <Link
                key={option.id}
                href={`/quiz/${quizId}/print?mode=${option.id}`}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-3 transition-colors",
                  "border-gray-200 hover:border-primary-300 hover:bg-primary-50/50",
                  "dark:border-gray-700 dark:hover:border-primary-700 dark:hover:bg-primary-950/30",
                  option.recommended &&
                    "border-primary-200 bg-primary-50/40 dark:border-primary-800 dark:bg-primary-950/20",
                )}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                  <Icon size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {option.label}
                    {option.recommended && (
                      <span className="rounded-full bg-primary-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        Rekomendasi
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-600 dark:text-gray-400">
                    {option.description}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </Dialog>
    </>
  );
}
