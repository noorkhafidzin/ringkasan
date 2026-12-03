"use client";

import { ChangeEvent, ClipboardEvent, DragEvent, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ALLOWED_IMAGE_MIME,
  MAX_IMAGE_BYTES,
  MAX_IMAGES_PER_SUMMARY,
  buildImageToken,
} from "@/lib/image-tokens";

// Preview is only mounted after the user switches tabs, so keep the whole
// markdown pipeline out of the editor's initial bundle.
const MarkdownRenderer = dynamic(
  () => import("./renderer").then((mod) => ({ default: mod.MarkdownRenderer })),
  {
    ssr: false,
    loading: () => <div className="h-32 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" aria-hidden="true" />,
  },
);

interface MarkdownEditorProps {
  value: string;
  onChange: (val: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  onFilesChange?: (files: File[]) => void;
}

interface PendingImage {
  file: File;
  url: string;
}

export function MarkdownEditor({
  value,
  onChange,
  label,
  placeholder = "Tulis Markdown di sini…",
  className,
  onFilesChange,
}: MarkdownEditorProps) {
  const [tab, setTab] = useState<"tulis" | "pratinjau">("tulis");
  const [pending, setPending] = useState<PendingImage[]>([]);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const pendingRef = useRef<PendingImage[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const selectionRef = useRef({ start: 0, end: 0 });

  useEffect(() => {
    const urls = pendingRef.current.map((item) => item.url);
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, []);

  function commitPending(next: PendingImage[]) {
    pendingRef.current = next;
    setPending(next);
    onFilesChange?.(next.map((item) => item.file));
  }

  function trackSelection(element: HTMLTextAreaElement) {
    selectionRef.current = {
      start: element.selectionStart ?? 0,
      end: element.selectionEnd ?? 0,
    };
  }

  function addFiles(files: File[]) {
    if (files.length === 0) return;

    const accepted: PendingImage[] = [];
    let message = "";

    for (const file of files) {
      if (!ALLOWED_IMAGE_MIME.has(file.type)) {
        message = "Format harus PNG, JPG, atau WebP";
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        message = "Ukuran gambar maksimal 2 MB";
        continue;
      }
      if (pendingRef.current.length + accepted.length >= MAX_IMAGES_PER_SUMMARY) {
        message = `Maksimal ${MAX_IMAGES_PER_SUMMARY} gambar per ringkasan`;
        break;
      }
      accepted.push({ file, url: URL.createObjectURL(file) });
    }

    if (accepted.length > 0) {
      const startIndex = pendingRef.current.length;
      const tokens = accepted
        .map((item, index) => buildImageToken(startIndex + index, item.file.name))
        .join("\n");
      const { start, end } = selectionRef.current;
      const safeStart = Math.min(Math.max(start, 0), value.length);
      const safeEnd = Math.min(Math.max(end, safeStart), value.length);
      const prefix = safeStart > 0 && value[safeStart - 1] !== "\n" ? "\n" : "";
      const insertion = `${prefix}${tokens}\n`;
      const nextValue = value.slice(0, safeStart) + insertion + value.slice(safeEnd);
      const cursor = safeStart + insertion.length;

      onChange(nextValue);
      selectionRef.current = { start: cursor, end: cursor };
      setTab("tulis");
      commitPending([...pendingRef.current, ...accepted]);

      requestAnimationFrame(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.focus();
        textarea.setSelectionRange(cursor, cursor);
      });
    }

    setError(message);
  }

  function handleFileInput(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    trackSelection(event.currentTarget);

    const fromItems = Array.from(event.clipboardData.items)
      .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter((file): file is File => file !== null);
    const files = fromItems.length > 0
      ? fromItems
      : Array.from(event.clipboardData.files).filter((file) => file.type.startsWith("image/"));

    if (files.length === 0) return;
    event.preventDefault();
    addFiles(files);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    if (event.dataTransfer.files.length === 0) return;
    event.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  function resolvePreview(src: string): string | undefined {
    if (!src.startsWith("upload:")) return undefined;
    const index = Number(src.slice("upload:".length));
    if (!Number.isInteger(index) || index < 0) return undefined;
    return pending[index]?.url;
  }

  return (
    <div
      className={cn("flex flex-col gap-2", className)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {label && <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}

      <div className="flex flex-wrap gap-2">
        <div className="flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1 w-fit dark:bg-gray-800">
          {(["tulis", "pratinjau"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "min-h-11 rounded px-4 text-sm font-medium transition-colors",
                tab === t
                  ? "bg-white text-primary-600 shadow-sm dark:bg-gray-900 dark:text-primary-400"
                  : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100",
              )}
            >
              {t === "tulis" ? "Tulis" : "Pratinjau"}
            </button>
          ))}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
          onChange={handleFileInput}
          className="hidden"
          aria-label="Pilih gambar"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <ImagePlus size={16} className="text-primary-600 dark:text-primary-400" />
          Sisip Gambar
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className={cn("relative rounded-lg", isDragging && "ring-2 ring-primary-500")}>
        {tab === "tulis" ? (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(event) => {
              trackSelection(event.currentTarget);
              onChange(event.currentTarget.value);
            }}
            onSelect={(event) => trackSelection(event.currentTarget)}
            onKeyUp={(event) => trackSelection(event.currentTarget)}
            onClick={(event) => trackSelection(event.currentTarget)}
            onPaste={handlePaste}
            placeholder={placeholder}
            className="min-h-[320px] w-full rounded-lg border border-gray-300 bg-white p-3 font-mono text-sm text-gray-900 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 resize-y dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
            spellCheck={false}
          />
        ) : (
          <div className="min-h-[320px] rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            {value ? (
              <MarkdownRenderer content={value} imageSrcResolver={resolvePreview} />
            ) : (
              <p className="text-sm text-gray-400 italic dark:text-gray-500">Tidak ada konten</p>
            )}
          </div>
        )}

        {isDragging && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-primary-50/90 text-sm font-semibold text-primary-700 dark:bg-primary-950/90 dark:text-primary-200">
            Lepas gambar di sini
          </div>
        )}
      </div>
    </div>
  );
}
