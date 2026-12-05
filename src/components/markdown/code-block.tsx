"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { getNodeText } from "@/lib/markdown-utils";

export function CodeBlock({ children, ...props }: React.ComponentPropsWithoutRef<"pre">) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const text = getNodeText(children);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="relative group my-3 max-w-full">
      <pre
        className="max-w-full overflow-x-auto rounded-xl p-3.5 pr-14 text-xs leading-relaxed border border-gray-200 bg-gray-900 text-gray-100 dark:border-gray-700 dark:bg-black/60"
        {...props}
      >
        {children}
      </pre>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Salin teks kode"
        className="absolute top-2.5 right-2.5 flex h-7 items-center gap-1 rounded-md bg-gray-800/90 hover:bg-gray-700 px-2 text-[10px] font-medium text-gray-300 transition-colors shadow-xs cursor-pointer select-none print:hidden"
      >
        {copied ? (
          <>
            <Check size={12} className="text-green-400" />
            <span className="text-green-400">Tersalin</span>
          </>
        ) : (
          <>
            <Copy size={12} />
            <span>Salin</span>
          </>
        )}
      </button>
    </div>
  );
}
