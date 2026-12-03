"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, ChevronRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { createSubject, updateSubject, deleteSubject } from "@/app/actions/subjects";
import type { Subject } from "@/db/schema";

interface SubjectListProps {
  subjects: Subject[];
}

export function SubjectList({ subjects }: SubjectListProps) {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  async function handleCreate(formData: FormData) {
    startTransition(async () => {
      const result = await createSubject(formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setAdding(false);
        setError("");
      }
    });
  }

  async function handleUpdate(formData: FormData) {
    if (!editing) return;
    startTransition(async () => {
      const result = await updateSubject(editing.id, formData);
      if (result?.error) {
        setError(result.error);
      } else {
        setEditing(null);
        setError("");
      }
    });
  }

  async function handleDelete() {
    if (!deleting) return;
    startTransition(async () => {
      await deleteSubject(deleting.id);
      setDeleting(null);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">{subjects.length} Ringkasan</p>
        <Button size="sm" onClick={() => { setAdding(true); setError(""); }}>
          <Plus size={16} />
          Tambah
        </Button>
      </div>

      {subjects.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center text-gray-400 dark:border-gray-800 dark:text-gray-500">
          <BookOpen size={36} className="mx-auto mb-3 opacity-50" />
          <p className="text-sm">Belum ada matkul. Tambahkan yang pertama!</p>
        </div>
      )}

      {subjects.length > 0 && (
        <div className="grid gap-3 lg:grid-cols-2">
          {subjects.map((subject) => (
            <Card key={subject.id} className="flex items-center gap-3 p-4">
              <Link
                href={`/s/${subject.id}`}
                className="flex flex-1 items-center gap-3 min-w-0"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-950/50">
                  <BookOpen size={18} className="text-primary-600 dark:text-primary-400" />
                </div>
                <span className="truncate font-medium">{subject.name}</span>
                <ChevronRight size={16} className="ml-auto shrink-0 text-gray-400 dark:text-gray-500" />
              </Link>
              <div className="flex shrink-0 gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => { setEditing(subject); setError(""); }}
                  aria-label="Edit"
                >
                  <Pencil size={15} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-red-500 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  onClick={() => setDeleting(subject)}
                  aria-label="Hapus"
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog Tambah */}
      <Dialog open={adding} onClose={() => setAdding(false)} title="Tambah Matkul">
        <form action={handleCreate} className="flex flex-col gap-4">
          <Input name="name" label="Nama Matkul" placeholder="cth. Kimia Organik" autoFocus required />
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setAdding(false)}>Batal</Button>
            <Button type="submit" disabled={isPending}>Simpan</Button>
          </div>
        </form>
      </Dialog>

      {/* Dialog Edit */}
      <Dialog open={!!editing} onClose={() => setEditing(null)} title="Ubah Nama Matkul">
        <form action={handleUpdate} className="flex flex-col gap-4">
          <Input
            name="name"
            label="Nama Matkul"
            defaultValue={editing?.name}
            autoFocus
            required
          />
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setEditing(null)}>Batal</Button>
            <Button type="submit" disabled={isPending}>Simpan</Button>
          </div>
        </form>
      </Dialog>

      {/* Dialog Hapus */}
      <Dialog open={!!deleting} onClose={() => setDeleting(null)} title="Hapus Matkul?">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Matkul <strong>{deleting?.name}</strong> beserta seluruh ringkasan, set soal, dan
          percobaan di dalamnya akan dihapus permanen.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)}>Batal</Button>
          <Button variant="danger" onClick={handleDelete} disabled={isPending}>
            Ya, Hapus
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
