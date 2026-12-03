"use client";

import { useState, useTransition } from "react";
import {
  createQuestion,
  updateQuestion,
  deleteQuestion,
  duplicateQuestion,
  importQuestions,
  updateQuiz,
  deleteQuiz,
} from "@/app/actions/quizzes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Copy, Upload, ChevronDown, ChevronUp, Check, Download, FileCode } from "lucide-react";
import type { Question } from "@/db/schema";
import { MarkdownRenderer } from "@/components/markdown/renderer";

interface QuizEditorProps {
  quizId: string;
  quizTitle: string;
  subjectId: string;
  questions: Question[];
}

const LETTERS = ["A", "B", "C", "D", "E"];

export function QuizEditor({ quizId, quizTitle, subjectId, questions }: QuizEditorProps) {
  const [isPending, startTransition] = useTransition();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [deletingQuestion, setDeletingQuestion] = useState<Question | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [showDeleteQuiz, setShowDeleteQuiz] = useState(false);
  const [importRaw, setImportRaw] = useState("");
  const [importResult, setImportResult] = useState<{ imported?: number; errors?: Array<{ block: string; line: number; message: string }> } | null>(null);
  const [error, setError] = useState("");

  // Add question option count
  const [addOptCount, setAddOptCount] = useState(4);
  const [editOptCount, setEditOptCount] = useState(4);

  function handleAddQuestion(formData: FormData) {
    formData.set("optionCount", String(addOptCount));
    startTransition(async () => {
      const result = await createQuestion(quizId, formData);
      if (result?.error) setError(result.error);
      else { setShowAddDialog(false); setError(""); }
    });
  }

  function handleUpdateQuestion(formData: FormData) {
    if (!editingQuestion) return;
    formData.set("optionCount", String(editOptCount));
    startTransition(async () => {
      const result = await updateQuestion(editingQuestion.id, quizId, formData);
      if (result?.error) setError(result.error);
      else { setEditingQuestion(null); setError(""); }
    });
  }

  function handleDeleteQuestion() {
    if (!deletingQuestion) return;
    startTransition(async () => {
      await deleteQuestion(deletingQuestion.id, quizId);
      setDeletingQuestion(null);
    });
  }

  function handleDuplicate(id: string) {
    startTransition(async () => { await duplicateQuestion(id, quizId); });
  }

  function handleImport(formData: FormData) {
    startTransition(async () => {
      const result = await importQuestions(quizId, formData);
      if (result?.error) {
        setImportResult({ errors: result.errors });
      } else {
        setImportResult({ imported: result?.imported, errors: result?.errors });
        setImportRaw("");
      }
    });
  }

  function handleDeleteQuiz() {
    startTransition(async () => { await deleteQuiz(quizId, subjectId); });
  }

  function openEdit(q: Question) {
    setEditOptCount((q.options as string[]).length);
    setEditingQuestion(q);
    setError("");
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Quiz title / danger zone */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-gray-700 dark:text-gray-300">{quizTitle}</h2>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => { setShowImport(true); setImportResult(null); }}>
            <Upload size={15} />Import
          </Button>
          <Button size="sm" variant="danger-outline" onClick={() => setShowDeleteQuiz(true)}>
            <Trash2 size={15} />Hapus Set
          </Button>
        </div>
      </div>

      {/* Question list */}
      <div className="flex flex-col gap-3">
        {questions.length === 0 && (
          <div className="rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-800 p-10 text-center text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400">
            Belum ada soal. Tambahkan atau import soal di bawah.
          </div>
        )}

        {questions.map((q, idx) => (
          <Card key={q.id}>
            <CardContent className="pt-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <Badge variant="secondary">#{idx + 1}</Badge>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => openEdit(q)} aria-label="Edit">
                    <Pencil size={14} />
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => handleDuplicate(q.id)} aria-label="Duplikat" disabled={isPending}>
                    <Copy size={14} />
                  </Button>
                  <Button variant="ghost" size="icon-sm" className="text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40" onClick={() => setDeletingQuestion(q)} aria-label="Hapus">
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
              <div className="text-sm font-medium mb-3">
                <MarkdownRenderer content={q.body} />
              </div>
              <div className="flex flex-col gap-1.5">
                {(q.options as string[]).map((opt, i) => (
                  <div key={i} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${i === q.answerIndex ? "bg-green-50 dark:bg-green-950/40 text-green-800 dark:text-green-300 font-medium border border-green-200 dark:border-green-800" : "bg-gray-50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300"}`}>
                    <span className="font-mono text-xs shrink-0 font-semibold">{LETTERS[i]}</span>
                    <div className="flex-1">
                      <MarkdownRenderer content={opt} inline />
                    </div>
                    {i === q.answerIndex && <Check size={14} className="shrink-0 text-green-600 dark:text-green-400" />}
                  </div>
                ))}
              </div>
              {q.explanation && (
                <div className="mt-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 p-2 text-xs text-amber-900 dark:text-amber-100 border border-amber-100 dark:border-amber-900">
                  <span className="font-semibold text-amber-800 dark:text-amber-300">Pembahasan: </span>
                  <MarkdownRenderer content={q.explanation} inline />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Button onClick={() => { setShowAddDialog(true); setAddOptCount(4); setError(""); }}>
        <Plus size={16} />
        Tambah Soal
      </Button>

      {/* Add Question Dialog */}
      <Dialog open={showAddDialog} onClose={() => setShowAddDialog(false)} title="Tambah Soal">
        <form action={handleAddQuestion} className="flex flex-col gap-3 max-h-[70vh] overflow-y-auto">
          <Textarea name="body" label="Teks Soal" placeholder="Rumus kimia air adalah…" required rows={3} />
          <div className="flex items-center gap-2 justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Jumlah opsi: <strong>{addOptCount}</strong></span>
            <div className="flex gap-1">
              <Button type="button" variant="outline" size="icon-sm" onClick={() => setAddOptCount(Math.max(2, addOptCount - 1))} disabled={addOptCount <= 2}><ChevronDown size={14} /></Button>
              <Button type="button" variant="outline" size="icon-sm" onClick={() => setAddOptCount(Math.min(5, addOptCount + 1))} disabled={addOptCount >= 5}><ChevronUp size={14} /></Button>
            </div>
          </div>
          {Array.from({ length: addOptCount }, (_, i) => (
            <Input key={i} name={`option_${i}`} label={`Opsi ${LETTERS[i]}`} placeholder={`Opsi ${LETTERS[i]}`} required />
          ))}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Kunci Jawaban</label>
            <select name="answerIndex" className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20">
              {Array.from({ length: addOptCount }, (_, i) => (
                <option key={i} value={i}>Opsi {LETTERS[i]}</option>
              ))}
            </select>
          </div>
          <Textarea name="explanation" label="Pembahasan (opsional)" placeholder="Penjelasan jawaban…" rows={2} />
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex justify-end gap-2 mt-1">
            <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>Batal</Button>
            <Button type="submit" disabled={isPending}>Simpan</Button>
          </div>
        </form>
      </Dialog>

      {/* Edit Question Dialog */}
      <Dialog open={!!editingQuestion} onClose={() => setEditingQuestion(null)} title="Edit Soal">
        {editingQuestion && (
          <form action={handleUpdateQuestion} className="flex flex-col gap-3 max-h-[70vh] overflow-y-auto">
            <Textarea name="body" label="Teks Soal" defaultValue={editingQuestion.body} required rows={3} />
            <div className="flex items-center gap-2 justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Jumlah opsi: <strong>{editOptCount}</strong></span>
              <div className="flex gap-1">
                <Button type="button" variant="outline" size="icon-sm" onClick={() => setEditOptCount(Math.max(2, editOptCount - 1))} disabled={editOptCount <= 2}><ChevronDown size={14} /></Button>
                <Button type="button" variant="outline" size="icon-sm" onClick={() => setEditOptCount(Math.min(5, editOptCount + 1))} disabled={editOptCount >= 5}><ChevronUp size={14} /></Button>
              </div>
            </div>
            {Array.from({ length: editOptCount }, (_, i) => (
              <Input key={i} name={`option_${i}`} label={`Opsi ${LETTERS[i]}`} defaultValue={(editingQuestion.options as string[])[i] ?? ""} required />
            ))}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Kunci Jawaban</label>
              <select name="answerIndex" defaultValue={editingQuestion.answerIndex} className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20">
                {Array.from({ length: editOptCount }, (_, i) => (
                  <option key={i} value={i}>Opsi {LETTERS[i]}</option>
                ))}
              </select>
            </div>
            <Textarea name="explanation" label="Pembahasan (opsional)" defaultValue={editingQuestion.explanation} rows={2} />
            {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            <div className="flex justify-end gap-2 mt-1">
              <Button type="button" variant="outline" onClick={() => setEditingQuestion(null)}>Batal</Button>
              <Button type="submit" disabled={isPending}>Simpan</Button>
            </div>
          </form>
        )}
      </Dialog>

      {/* Delete Question Dialog */}
      <Dialog open={!!deletingQuestion} onClose={() => setDeletingQuestion(null)} title="Hapus Soal?">
        <p className="text-sm text-gray-600 dark:text-gray-400">Soal ini akan dihapus permanen.</p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeletingQuestion(null)}>Batal</Button>
          <Button variant="danger" onClick={handleDeleteQuestion} disabled={isPending}>Hapus</Button>
        </div>
      </Dialog>

      {/* Delete Quiz Dialog */}
      <Dialog open={showDeleteQuiz} onClose={() => setShowDeleteQuiz(false)} title="Hapus Set Latihan?">
        <p className="text-sm text-gray-600 dark:text-gray-400">Set soal beserta seluruh percobaan akan dihapus permanen.</p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setShowDeleteQuiz(false)}>Batal</Button>
          <Button variant="danger" onClick={handleDeleteQuiz} disabled={isPending}>Hapus</Button>
        </div>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={showImport} onClose={() => setShowImport(false)} title="Import Soal Massal" className="max-w-lg">
        <form action={handleImport} className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 rounded-lg bg-green-50 dark:bg-green-950/40 p-2.5 text-xs text-green-900 dark:text-green-100">
            <div>
              <p className="font-medium">Mendukung Persamaan Matematika KaTeX</p>
              <p className="text-green-700 dark:text-green-400">Gunakan tanda $ untuk inline atau $$ untuk blok.</p>
            </div>
            <a
              href="/templates/template-latihan-soal.txt"
              download="template-latihan-soal.txt"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-green-800 dark:text-green-300 hover:text-green-950 underline"
            >
              <Download size={13} />
              Unduh Template
            </a>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".txt,.md"
              id="quiz-editor-file"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const text = await file.text();
                  setImportRaw(text);
                } catch {
                  setError("Gagal membaca berkas.");
                }
              }}
              className="hidden"
            />
            <label
              htmlFor="quiz-editor-file"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 shadow-sm"
            >
              <Upload size={14} className="text-green-600 dark:text-green-400" />
              Pilih Berkas Soal (.txt / .md)
            </label>
            <span className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">atau tempel teks di bawah</span>
          </div>

          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 p-3 text-xs text-gray-500 dark:text-gray-400 font-mono whitespace-pre-wrap leading-relaxed">
{`Q: Rumus percepatan $a$ dengan gaya $F$ dan massa $m$?
A) $a = F \\cdot m$
B) $a = \\frac{F}{m}$ *
C) $a = \\frac{m}{F}$
Pembahasan: Menurut Hukum II Newton, $\\Sigma F = m \\cdot a$, sehingga $a = \\frac{F}{m}$.`}
          </div>

          <Textarea
            name="raw"
            label="Teks Soal"
            value={importRaw}
            onChange={(e) => setImportRaw(e.target.value)}
            rows={8}
            placeholder="Q: ..."
            required
          />
          {importResult && (
            <div className="flex flex-col gap-2">
              {importResult.imported != null && (
                <p className="text-sm text-green-700 dark:text-green-400 font-medium">✓ {importResult.imported} soal berhasil diimpor</p>
              )}
              {importResult.errors && importResult.errors.length > 0 && (
                <div className="rounded-lg bg-red-50 dark:bg-red-950/40 p-3">
                  <p className="text-xs font-medium text-red-700 dark:text-red-300 mb-1">Error ({importResult.errors.length} blok):</p>
                  {importResult.errors.map((e, i) => (
                    <p key={i} className="text-xs text-red-600 dark:text-red-400">Baris {e.line}: {e.message} ({e.block}…)</p>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowImport(false)}>Tutup</Button>
            <Button type="submit" disabled={isPending || !importRaw.trim()}>Import</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
