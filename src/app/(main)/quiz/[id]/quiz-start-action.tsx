"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Play, Shuffle } from "lucide-react";

interface QuizStartActionProps {
  quizId: string;
}

export function QuizStartAction({ quizId }: QuizStartActionProps) {
  const [shuffle, setShuffle] = useState(true);

  return (
    <div className="flex flex-col gap-3">
      <Link href={`/quiz/${quizId}/play${shuffle ? "" : "?shuffle=0"}`}>
        <Button size="lg" className="w-full gap-3 text-base shadow-sm">
          <Play size={20} />
          Mulai Latihan
        </Button>
      </Link>

      <label className="flex items-center justify-between rounded-xl bg-white border border-gray-200 px-4 py-2.5 text-xs text-gray-700 cursor-pointer hover:bg-gray-50 transition-colors select-none dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800">
        <div className="flex items-center gap-2 font-medium">
          <Shuffle size={14} className={shuffle ? "text-primary-600 dark:text-primary-400" : "text-gray-400 dark:text-gray-500"} />
          <span>Acak urutan soal</span>
          <span className="text-[10px] text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded font-semibold dark:bg-primary-950/50 dark:text-primary-300">
            Default
          </span>
        </div>
        <input
          type="checkbox"
          checked={shuffle}
          onChange={(e) => setShuffle(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer dark:border-gray-600 dark:bg-gray-800"
        />
      </label>
    </div>
  );
}
