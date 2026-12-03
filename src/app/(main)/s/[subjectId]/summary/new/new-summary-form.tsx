"use client";

import { useState, useTransition, ChangeEvent } from "react";
import { SUMMARY_TEMPLATES } from "@/lib/templates";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createSummary } from "@/app/actions/summaries";
import { MarkdownEditor } from "@/components/markdown/editor";
import { Upload, Download, FileCode, Sparkles } from "lucide-react";

interface NewSummaryFormProps {
  subjectId: string;
  subjectName: string;
}

export function NewSummaryForm({ subjectId, subjectName }: NewSummaryFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [step, setStep] = useState<"template" | "edit">("template");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSelectTemplate(id: string) {
    const tpl = SUMMARY_TEMPLATES.find((t) => t.id === id);
    setContent(tpl?.content ?? "");
    setPendingFiles([]);
    setStep("edit");
  }

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      setContent(text);
      setPendingFiles([]);

      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      const headingMatch = text.match(/^#\s+(.+)$/m);
      setTitle(headingMatch ? headingMatch[1].trim() : cleanName);
      setStep("edit");
      setError("");
    } catch {
      setError("Gagal membaca berkas.");
    }
  }

  function handleSubmit(formData: FormData) {
    formData.set("title", title);
    formData.set("content", content);
    pendingFiles.forEach((file, index) => formData.append(`image_${index}`, file));

    startTransition(async () => {
      const result = await createSummary(subjectId, formData);
      if (result?.error) setError(result.error);
    });
  }

  if (step === "template") {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Matkul: <strong>{subjectName}</strong>
          </p>
          <div className="mt-1 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Pilih Template atau Unggah Berkas</h2>
            <a
              href="/templates/template-ringkasan.md"
              download="template-ringkasan.md"
              className="inline-flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-700 hover:underline font-medium dark:text-primary-400 dark:hover:text-primary-300"
            >
              <Download size={14} />
              Unduh Template (.md)
            </a>
          </div>
        </div>

        {/* Card Upload Berkas */}
        <div className="rounded-xl border-2 border-dashed border-primary-300 bg-primary-50/50 p-5 text-center transition-all hover:bg-primary-50 dark:border-primary-800 dark:bg-primary-950/30 dark:hover:bg-primary-950/50">
          <input
            type="file"
            accept=".md,.txt"
            id="summary-upload-input"
            onChange={handleFileUpload}
            className="hidden"
          />
          <label htmlFor="summary-upload-input" className="cursor-pointer flex flex-col items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-primary-600 mb-2 dark:bg-primary-950/60 dark:text-primary-300">
              <Upload size={22} />
            </div>
            <p className="font-semibold text-primary-900 dark:text-primary-100">Unggah Berkas Markdown (.md / .txt)</p>
            <p className="mt-1 text-xs text-primary-700 max-w-sm dark:text-primary-300">
              Materi dan rumus KaTeX dari berkas akan langsung dimuat ke editor.
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-primary-700">
              <FileCode size={14} />
              Pilih Berkas Komputer / HP
            </span>
          </label>
        </div>

        {/* Templates bawaan */}
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-3 flex items-center gap-1.5 dark:text-gray-400">
            <Sparkles size={16} className="text-amber-500 dark:text-amber-400" />
            Atau Gunakan Template Struktur Bawaan:
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {SUMMARY_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => handleSelectTemplate(tpl.id)}
                className="rounded-xl border-2 border-gray-200 p-4 text-left transition-all hover:border-primary-400 hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-800 dark:hover:border-primary-700 dark:hover:bg-primary-950/40"
              >
                <p className="font-medium text-gray-900 dark:text-gray-100">{tpl.label}</p>
                <p className="mt-1 text-xs text-gray-400 line-clamp-2 dark:text-gray-500">
                  {tpl.content ? tpl.content.slice(0, 60) + "…" : "Mulai dari halaman kosong"}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="content" value={content} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setStep("template")}
        >
          ← Ganti template
        </Button>

        <div className="flex items-center gap-2">
          <input
            type="file"
            accept=".md,.txt"
            id="summary-edit-upload"
            onChange={handleFileUpload}
            className="hidden"
          />
          <label
            htmlFor="summary-edit-upload"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <Upload size={13} className="text-primary-600 dark:text-primary-400" />
            Muat Berkas Lain
          </label>
          <a
            href="/templates/template-ringkasan.md"
            download="template-ringkasan.md"
            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <Download size={13} className="text-primary-600 dark:text-primary-400" />
            Contoh KaTeX
          </a>
        </div>
      </div>

      <Input
        name="title"
        label="Judul Ringkasan"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="cth. Bab 1 – Ikatan Kimia & KaTeX"
        required
        autoFocus
      />

      <MarkdownEditor
        value={content}
        onChange={setContent}
        onFilesChange={setPendingFiles}
        label="Konten Markdown"
      />

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <Button type="submit" size="lg" className="w-full" disabled={isPending || !title.trim()}>
        {isPending ? "Menyimpan…" : "Simpan Ringkasan"}
      </Button>
    </form>
  );
}
