import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format tanggal ke "12 Jan 2024, 09:30" */
export function formatDate(date: Date | number | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

/** Potong teks jika terlalu panjang */
export function truncate(text: string, max = 80): string {
  return text.length <= max ? text : text.slice(0, max - 1) + "…";
}
