"use client";

import { useState, useEffect, useTransition, ChangeEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  FileText,
  ChevronRight,
  ListChecks,
  Upload,
  Download,
  FileCode,
  AlertCircle,
  CheckCircle2,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatDate } from "@/lib/utils";
import { createQuiz, createQuizWithImport } from "@/app/actions/quizzes";
import { createSummaryFromImport, reorderSummaries } from "@/app/actions/summaries";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { parseImport } from "@/lib/import-parser";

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
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "latihan" ? "latihan" : "ringkasan";
  const [tab, setTab] = useState<"ringkasan" | "latihan">(initialTab);
  const [summaryList, setSummaryList] = useState(summaries);
  const [isReorderingSummaries, setIsReorderingSummaries] = useState(false);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "latihan" || t === "ringkasan") {
      setTab(t);
    }
  }, [searchParams]);

  useEffect(() => {
    setSummaryList(summaries);
  }, [summaries]);

  function moveSummary(idx: number, direction: "up" | "down") {
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= summaryList.length) return;
    const next = [...summaryList];
    const temp = next[idx]!;
    next[idx] = next[targetIdx]!;
    next[targetIdx] = temp;
    setSummaryList(next);
    startTransition(async () => {
      await reorderSummaries(subjectId, next.map((s) => s.id));
    });
  }

  // State: Add empty quiz set
  const [addingQuiz, setAddingQuiz] = useState(false);
  const [quizError, setQuizError] = useState("");

  // State: Import summary from file
  const [importingSummary, setImportingSummary] = useState(false);
  const [summaryTitle, setSummaryTitle] = useState("");
  const [summaryContent, setSummaryContent] = useState("");
  const [summaryFileName, setSummaryFileName] = useState("");
  const [summaryError, setSummaryError] = useState("");

  // State: Import quiz set from file
  const [importingQuiz, setImportingQuiz] = useState(false);
  const [quizImportTitle, setQuizImportTitle] = useState("");
  const [quizRawText, setQuizRawText] = useState("");
  const [quizFileName, setQuizFileName] = useState("");
  const [quizPreview, setQuizPreview] = useState<{
    validCount: number;
    errors: Array<{ block: string; line: number; message: string }>;
  } | null>(null);
  const [quizImportError, setQuizImportError] = useState("");

  const [isPending, startTransition] = useTransition();

  function handleAddQuiz(formData: FormData) {
    startTransition(async () => {
      const result = await createQuiz(subjectId, formData);
      if (result?.error) setQuizError(result.error);
      else setAddingQuiz(false);
    });
  }

  // Handle summary file upload change
  async function handleSummaryFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setSummaryFileName(file.name);
    try {
      const text = await file.text();
      setSummaryContent(text);

      // Auto-fill title from filename or first heading
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      const headingMatch = text.match(/^#\s+(.+)$/m);
      setSummaryTitle(headingMatch ? headingMatch[1].trim() : cleanName);
      setSummaryError("");
    } catch {
      setSummaryError("Gagal membaca berkas.");
    }
  }

  function handleImportSummarySubmit(formData: FormData) {
    if (!summaryContent.trim()) {
      setSummaryError("Konten ringkasan tidak boleh kosong.");
      return;
    }
    formData.set("title", summaryTitle);
    formData.set("content", summaryContent);

    startTransition(async () => {
      const result = await createSummaryFromImport(subjectId, formData);
      if (result?.error) {
        setSummaryError(result.error);
      }
    });
  }

  // Handle quiz file upload change
  async function handleQuizFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setQuizFileName(file.name);
    try {
      const text = await file.text();
      setQuizRawText(text);

      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      setQuizImportTitle(cleanName);

      const parsed = parseImport(text);
      setQuizPreview({
        validCount: parsed.valid.length,
        errors: parsed.errors,
      });
      setQuizImportError("");
    } catch {
      setQuizImportError("Gagal membaca berkas soal.");
    }
  }

  function handleQuizRawChange(text: string) {
    setQuizRawText(text);
    if (text.trim()) {
      const parsed = parseImport(text);
      setQuizPreview({
        validCount: parsed.valid.length,
        errors: parsed.errors,
      });
    } else {
      setQuizPreview(null);
    }
  }

  function handleImportQuizSubmit(formData: FormData) {
    if (!quizRawText.trim()) {
      setQuizImportError("Teks soal tidak boleh kosong.");
      return;
    }
    formData.set("title", quizImportTitle || "Latihan Baru");
    formData.set("raw", quizRawText);

    startTransition(async () => {
      const result = await createQuizWithImport(subjectId, formData);
      if (result?.error) {
        setQuizImportError(result.error);
        if (result.errors) {
          setQuizPreview({ validCount: 0, errors: result.errors });
        }
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Switch Tab */}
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

      {/* Tab: Ringkasan */}
      {tab === "ringkasan" && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <a
              href="/templates/template-ringkasan.md"
              download="template-ringkasan.md"
              className="inline-flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-700 hover:underline font-medium"
            >
              <Download size={14} />
              Unduh Template (.md)
            </a>
            <div className="flex flex-wrap items-center gap-2">
              {summaryList.length > 1 && (
                <Button
                  size="sm"
                  variant={isReorderingSummaries ? "default" : "outline"}
                  onClick={() => setIsReorderingSummaries((prev) => !prev)}
                  className="min-h-[36px]"
                >
                  <ArrowUpDown size={15} />
                  {isReorderingSummaries ? "Selesai" : "Atur Urutan"}
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setImportingSummary(true);
                  setSummaryTitle("");
                  setSummaryContent("");
                  setSummaryFileName("");
                  setSummaryError("");
                }}
              >
                <Upload size={15} />
                Import File
              </Button>
              <Link href={`/s/${subjectId}/summary/new`}>
                <Button size="sm">
                  <Plus size={16} />
                  Tambah
                </Button>
              </Link>
            </div>
          </div>

          {isReorderingSummaries && summaryList.length > 1 && (
            <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-3 text-xs text-primary-800">
              Gunakan tombol panah untuk memindahkan urutan ringkasan ke atas atau ke bawah.
            </div>
          )}

          {summaryList.length === 0 && (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center text-gray-400">
              <FileText size={36} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">Belum ada ringkasan materi</p>
              <p className="mt-1 text-xs text-gray-400">
                Tulis langsung atau import dari berkas Markdown (.md).
              </p>
            </div>
          )}

          {isReorderingSummaries
            ? summaryList.map((s, idx) => (
                <Card key={s.id} className="flex items-center gap-3 p-3.5 border-gray-200 bg-white shadow-sm">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-sm text-gray-900">{s.title}</p>
                    <p className="text-xs text-gray-400">{formatDate(s.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveSummary(idx, "up")}
                      disabled={idx === 0 || isPending}
                      aria-label={`Pindahkan ${s.title} ke atas`}
                      className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronUp size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSummary(idx, "down")}
                      disabled={idx === summaryList.length - 1 || isPending}
                      aria-label={`Pindahkan ${s.title} ke bawah`}
                      className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronDown size={18} />
                    </button>
                  </div>
                </Card>
              ))
            : summaryList.map((s) => (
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

      {/* Tab: Latihan */}
      {tab === "latihan" && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <a
              href="/templates/template-latihan-soal.txt"
              download="template-latihan-soal.txt"
              className="inline-flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-700 hover:underline font-medium"
            >
              <Download size={14} />
              Unduh Template Soal (.txt)
            </a>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setImportingQuiz(true);
                  setQuizImportTitle("");
                  setQuizRawText("");
                  setQuizFileName("");
                  setQuizPreview(null);
                  setQuizImportError("");
                }}
              >
                <Upload size={15} />
                Import File
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setAddingQuiz(true);
                  setQuizError("");
                }}
              >
                <Plus size={16} />
                Tambah Set
              </Button>
            </div>
          </div>

          {quizzes.length === 0 && (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center text-gray-400">
              <ListChecks size={36} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">Belum ada set soal latihan</p>
              <p className="mt-1 text-xs text-gray-400">
                Buat set baru atau import sekaligus dari berkas soal (.txt / .md).
              </p>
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

      {/* Dialog: Buat Set Latihan Kosong */}
      <Dialog open={addingQuiz} onClose={() => setAddingQuiz(false)} title="Tambah Set Latihan">
        <form action={handleAddQuiz} className="flex flex-col gap-4">
          <Input name="title" label="Judul Set" placeholder="cth. Latihan Bab 3" autoFocus required />
          {quizError && <p className="text-sm text-red-600">{quizError}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setAddingQuiz(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              Buat
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Dialog: Import Ringkasan via File */}
      <Dialog
        open={importingSummary}
        onClose={() => setImportingSummary(false)}
        title="Import Ringkasan Materi"
        className="max-w-lg"
      >
        <form action={handleImportSummarySubmit} className="flex flex-col gap-4">
          <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-900 flex items-start justify-between gap-2">
            <div>
              <p className="font-medium">Mendukung format Markdown (.md / .txt)</p>
              <p className="mt-0.5 text-blue-700">
                Termasuk rumus matematika KaTeX: <code className="bg-blue-100 px-1 rounded">$E=mc^2$</code> atau <code className="bg-blue-100 px-1 rounded">$$\Delta G = \Delta H - T\Delta S$$</code>.
              </p>
            </div>
            <a
              href="/templates/template-ringkasan.md"
              download="template-ringkasan.md"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-blue-700 hover:text-blue-900 underline text-xs"
            >
              <Download size={13} />
              Template
            </a>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Pilih Berkas Markdown</label>
            <div className="flex items-center gap-2">
              <input
                type="file"
                accept=".md,.txt"
                id="summary-file-input"
                onChange={handleSummaryFileChange}
                className="hidden"
              />
              <label
                htmlFor="summary-file-input"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm"
              >
                <FileCode size={16} className="text-primary-600" />
                {summaryFileName ? "Ganti Berkas" : "Pilih Berkas (.md / .txt)"}
              </label>
              {summaryFileName && (
                <span className="text-xs text-gray-500 truncate max-w-[200px]">{summaryFileName}</span>
              )}
            </div>
          </div>

          <Input
            name="title"
            label="Judul Ringkasan"
            value={summaryTitle}
            onChange={(e) => setSummaryTitle(e.target.value)}
            placeholder="cth. Bab 1 – Termodinamika Kimia"
            required
          />

          <Textarea
            name="content"
            label="Isi / Pratinjau Ringkasan"
            value={summaryContent}
            onChange={(e) => setSummaryContent(e.target.value)}
            placeholder="# Judul Ringkasan&#10;&#10;Tulis materi atau pilih berkas..."
            rows={7}
            required
          />

          {summaryError && <p className="text-sm text-red-600">{summaryError}</p>}

          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setImportingSummary(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending || !summaryContent.trim()}>
              {isPending ? "Mengimpor…" : "Import & Simpan"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Dialog: Import Set Latihan via File */}
      <Dialog
        open={importingQuiz}
        onClose={() => setImportingQuiz(false)}
        title="Import Set Latihan Soal"
        className="max-w-lg"
      >
        <form action={handleImportQuizSubmit} className="flex flex-col gap-4">
          <div className="rounded-lg bg-green-50 p-3 text-xs text-green-900 flex items-start justify-between gap-2">
            <div>
              <p className="font-medium">Format Soal Otomatis (KaTeX Didukung)</p>
              <p className="mt-0.5 text-green-800">
                Gunakan <code className="bg-green-100 px-1 rounded">Q: Soal</code>, opsi <code className="bg-green-100 px-1 rounded">A) Opsi *</code> (tanda bintang pada kunci), dan <code className="bg-green-100 px-1 rounded">Pembahasan:</code>.
              </p>
            </div>
            <a
              href="/templates/template-latihan-soal.txt"
              download="template-latihan-soal.txt"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-green-800 hover:text-green-950 underline text-xs"
            >
              <Download size={13} />
              Template
            </a>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Pilih Berkas Soal</label>
            <div className="flex items-center gap-2">
              <input
                type="file"
                accept=".txt,.md"
                id="quiz-file-input"
                onChange={handleQuizFileChange}
                className="hidden"
              />
              <label
                htmlFor="quiz-file-input"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm"
              >
                <Upload size={16} className="text-green-600" />
                {quizFileName ? "Ganti Berkas" : "Pilih Berkas (.txt / .md)"}
              </label>
              {quizFileName && (
                <span className="text-xs text-gray-500 truncate max-w-[200px]">{quizFileName}</span>
              )}
            </div>
          </div>

          <Input
            name="title"
            label="Judul Set Latihan"
            value={quizImportTitle}
            onChange={(e) => setQuizImportTitle(e.target.value)}
            placeholder="cth. Latihan Bab 1 – Kinematika"
            required
          />

          <Textarea
            name="raw"
            label="Teks / Data Soal"
            value={quizRawText}
            onChange={(e) => handleQuizRawChange(e.target.value)}
            placeholder={`Q: Berapakah hasil dari $2^3$?&#10;A) 6&#10;B) 8 *&#10;C) 9&#10;Pembahasan: $2^3 = 2 \\times 2 \\times 2 = 8$.`}
            rows={7}
            required
          />

          {quizPreview && (
            <div className="flex flex-col gap-1.5">
              {quizPreview.validCount > 0 && (
                <div className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 rounded-lg p-2.5">
                  <CheckCircle2 size={15} />
                  <span>{quizPreview.validCount} soal siap diimpor</span>
                </div>
              )}
              {quizPreview.errors.length > 0 && (
                <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700 flex flex-col gap-1">
                  <div className="flex items-center gap-1 font-semibold text-red-800">
                    <AlertCircle size={14} />
                    <span>Perhatian: Ditemukan {quizPreview.errors.length} masalah format</span>
                  </div>
                  {quizPreview.errors.slice(0, 3).map((err, i) => (
                    <p key={i} className="text-red-600 pl-4">
                      • Baris {err.line}: {err.message}
                    </p>
                  ))}
                  {quizPreview.errors.length > 3 && (
                    <p className="text-red-500 pl-4 italic">
                      + {quizPreview.errors.length - 3} kesalahan lainnya...
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {quizImportError && <p className="text-sm text-red-600">{quizImportError}</p>}

          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setImportingQuiz(false)}>
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isPending || !quizRawText.trim() || (quizPreview?.validCount ?? 0) === 0}
            >
              {isPending ? "Mengimpor…" : `Import & Buat Set (${quizPreview?.validCount ?? 0} Soal)`}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
