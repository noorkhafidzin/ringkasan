"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { MarkdownRenderer } from "./renderer";

interface MarkdownEditorProps {
  value: string;
  onChange: (val: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

export function MarkdownEditor({
  value,
  onChange,
  label,
  placeholder = "Tulis Markdown di sini…",
  className,
}: MarkdownEditorProps) {
  const [tab, setTab] = useState<"tulis" | "pratinjau">("tulis");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}

      <div className="flex gap-1 rounded-lg bg-gray-100 p-1 w-fit">
        {(["tulis", "pratinjau"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "rounded px-3 py-1 text-xs font-medium transition-colors",
              tab === t ? "bg-white text-primary-600 shadow-sm" : "text-gray-500 hover:text-gray-900",
            )}
          >
            {t === "tulis" ? "Tulis" : "Pratinjau"}
          </button>
        ))}
      </div>

      {tab === "tulis" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-h-[320px] w-full rounded-lg border border-gray-300 bg-white p-3 font-mono text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 resize-y"
          spellCheck={false}
        />
      ) : (
        <div className="min-h-[320px] rounded-lg border border-gray-200 bg-white p-4">
          {value ? (
            <MarkdownRenderer content={value} />
          ) : (
            <p className="text-sm text-gray-400 italic">Tidak ada konten</p>
          )}
        </div>
      )}
    </div>
  );
}
