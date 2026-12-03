"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updateSummary, deleteSummary } from "@/app/actions/summaries";
import { MarkdownEditor } from "@/components/markdown/editor";
import { Dialog } from "@/components/ui/dialog";
import { Trash2 } from "lucide-react";

interface EditSummaryFormProps {
  id: string;
  subjectId: string;
  title: string;
  content: string;
}

export function EditSummaryForm({ id, subjectId, title, content: initialContent }: EditSummaryFormProps) {
  const [content, setContent] = useState(initialContent);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleUpdate(formData: FormData) {
    formData.set("content", content);
    pendingFiles.forEach((file, index) => formData.append(`image_${index}`, file));

    startTransition(async () => {
      const result = await updateSummary(id, subjectId, formData);
      if (result?.error) setError(result.error);
    });
  }

  function handleDelete() {
    startTransition(async () => {
      await deleteSummary(id, subjectId);
    });
  }

  return (
    <>
      <form action={handleUpdate} className="flex flex-col gap-4">
        <input type="hidden" name="content" value={content} />

        <Input name="title" label="Judul Ringkasan" defaultValue={title} required autoFocus />

        <MarkdownEditor
          value={content}
          onChange={setContent}
          onFilesChange={setPendingFiles}
          label="Konten"
        />

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex gap-2">
          <Button
            type="button"
            variant="danger-outline"
            size="md"
            onClick={() => setShowDelete(true)}
          >
            <Trash2 size={15} />
            Hapus
          </Button>
          <Button type="submit" disabled={isPending} className="flex-1">
            Simpan Perubahan
          </Button>
        </div>
      </form>

      <Dialog open={showDelete} onClose={() => setShowDelete(false)} title="Hapus Ringkasan?">
        <p className="text-sm text-gray-600 dark:text-gray-400">Ringkasan ini akan dihapus permanen.</p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setShowDelete(false)}>Batal</Button>
          <Button variant="danger" onClick={handleDelete} disabled={isPending}>Hapus</Button>
        </div>
      </Dialog>
    </>
  );
}
