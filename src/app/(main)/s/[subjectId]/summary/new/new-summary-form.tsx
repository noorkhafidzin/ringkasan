"use client";

import { useState, useTransition } from "react";
import { SUMMARY_TEMPLATES } from "@/lib/templates";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createSummary } from "@/app/actions/summaries";
import { MarkdownEditor } from "@/components/markdown/editor";

interface NewSummaryFormProps {
  subjectId: string;
  subjectName: string;
}

export function NewSummaryForm({ subjectId, subjectName }: NewSummaryFormProps) {
  const [selectedTemplate, setSelectedTemplate] = useState("kosong");
  const [content, setContent] = useState("");
  const [step, setStep] = useState<"template" | "edit">("template");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSelectTemplate(id: string) {
    const tpl = SUMMARY_TEMPLATES.find((t) => t.id === id);
    setSelectedTemplate(id);
    setContent(tpl?.content ?? "");
    setStep("edit");
  }

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const result = await createSummary(subjectId, formData);
      if (result?.error) setError(result.error);
    });
  }

  if (step === "template") {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <p className="text-sm text-gray-500">
            Matkul: <strong>{subjectName}</strong>
          </p>
          <h2 className="mt-1 text-lg font-semibold">Pilih Template</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {SUMMARY_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => handleSelectTemplate(tpl.id)}
              className="rounded-xl border-2 border-gray-200 p-4 text-left transition-all hover:border-primary-400 hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <p className="font-medium">{tpl.label}</p>
              <p className="mt-1 text-xs text-gray-400 line-clamp-2">
                {tpl.content ? tpl.content.slice(0, 60) + "…" : "Mulai dari awal"}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="content" value={content} />

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setStep("template")}
        >
          ← Ganti template
        </Button>
      </div>

      <Input name="title" label="Judul Ringkasan" placeholder="cth. Bab 1 – Ikatan Kimia" required autoFocus />

      <MarkdownEditor value={content} onChange={setContent} label="Konten" />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? "Menyimpan…" : "Simpan Ringkasan"}
      </Button>
    </form>
  );
}
