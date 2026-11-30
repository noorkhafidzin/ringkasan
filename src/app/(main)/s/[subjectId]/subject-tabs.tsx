"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, FileText, ChevronRight, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatDate } from "@/lib/utils";
import { createQuiz } from "@/app/actions/quizzes";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface Summary {
  id: string;
  title: string;
  createdAt: number;
}

interface Quiz {
  id: string;
  title: string;
  createdAt: number;
}

interface SubjectTabsProps {
  subjectId: string;
  summaries: Summary[];
  quizzes: Quiz[];
}

export function SubjectTabs({ subjectId, summaries, quizzes }: SubjectTabsProps) {
  const [tab, setTab] = useState<"ringkasan" | "latihan">("ringkasan");
  const [addingQuiz, setAddingQuiz] = useState(false);
  const [quizError, setQuizError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleAddQuiz(formData: FormData) {
    startTransition(async () => {
      const result = await createQuiz(subjectId, formData);
      if (result?.error) setQuizError(result.error);
      else setAddingQuiz(false);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex rounded-xl bg-gray-100 p-1">
        {(["ringkasan", "latihan"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 rounded-lg py-2 text-sm font-medium transition-colors",
              tab === t ? "bg-white text-primary-600 shadow-sm" : "text-gray-500 hover:text-gray-900",
            )}
          >
            {t === "ringkasan" ? "Ringkasan" : "Latihan"}
          </button>
        ))}
      </div>

      {tab === "ringkasan" && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-end">
            <Link href={`/s/${subjectId}/summary/new`}>
              <Button size="sm"><Plus size={16} />Tambah Ringkasan</Button>
            </Link>
          </div>
          {summaries.length === 0 && (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center text-gray-400">
              <FileText size={36} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">Belum ada ringkasan</p>
            </div>
          )}
          {summaries.map((s) => (
            <Link key={s.id} href={`/summary/${s.id}`}>
              <Card className="flex items-center gap-3 p-4 hover:border-primary-200 hover:shadow-md transition-all">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100">
                  <FileText size={18} className="text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{s.title}</p>
                  <p className="text-xs text-gray-400">{formatDate(s.createdAt)}</p>
                </div>
                <ChevronRight size={16} className="shrink-0 text-gray-400" />
              </Card>
            </Link>
          ))}
        </div>
      )}

      {tab === "latihan" && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setAddingQuiz(true); setQuizError(""); }}>
              <Plus size={16} />Tambah Set
            </Button>
          </div>
          {quizzes.length === 0 && (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center text-gray-400">
              <ListChecks size={36} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">Belum ada set soal</p>
            </div>
          )}
          {quizzes.map((q) => (
            <Link key={q.id} href={`/quiz/${q.id}`}>
              <Card className="flex items-center gap-3 p-4 hover:border-primary-200 hover:shadow-md transition-all">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100">
                  <ListChecks size={18} className="text-green-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{q.title}</p>
                  <p className="text-xs text-gray-400">{formatDate(q.createdAt)}</p>
                </div>
                <ChevronRight size={16} className="shrink-0 text-gray-400" />
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Dialog open={addingQuiz} onClose={() => setAddingQuiz(false)} title="Tambah Set Latihan">
        <form action={handleAddQuiz} className="flex flex-col gap-4">
          <Input name="title" label="Judul Set" placeholder="cth. Latihan Bab 3" autoFocus required />
          {quizError && <p className="text-sm text-red-600">{quizError}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setAddingQuiz(false)}>Batal</Button>
            <Button type="submit" disabled={isPending}>Buat</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
