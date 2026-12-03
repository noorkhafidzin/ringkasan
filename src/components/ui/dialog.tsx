"use client";

import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "./button";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function Dialog({ open, onClose, title, children, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open) {
      if (!el.open) {
        try {
          el.showModal();
        } catch {
          // fallback
        }
      }
    } else {
      if (el.open) el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handler = () => onClose();
    el.addEventListener("cancel", handler);
    return () => el.removeEventListener("cancel", handler);
  }, [onClose]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      className={cn(
        "m-auto w-full max-w-md rounded-xl bg-white p-6 shadow-xl backdrop:bg-black/50 dark:border dark:border-gray-800 dark:bg-gray-900 dark:text-gray-100",
        "open:flex open:flex-col open:gap-4",
        className,
      )}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Tutup">
          <X size={16} />
        </Button>
      </div>
      {children}
    </dialog>
  );
}
