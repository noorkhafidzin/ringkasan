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

/** Format ukuran berkas dengan satuan yang mudah dibaca. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** exponent;
  const digits = exponent === 0 ? 0 : 1;

  return `${value.toFixed(digits).replace(".", ",")} ${units[exponent]}`;
}
