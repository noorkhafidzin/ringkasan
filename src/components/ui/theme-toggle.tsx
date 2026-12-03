"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "theme";

/**
 * Theme switch that lives in the Profil tab. The root layout applies the saved
 * theme before first paint, so this only needs to mirror the current state.
 */
export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Private mode / storage disabled: theme still applies for this page.
    }
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggle}
      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-left transition-colors hover:bg-gray-50 cursor-pointer dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800/70"
    >
      <span className="flex items-center gap-2.5 min-w-0">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-950/50 dark:text-primary-300">
          {isDark ? <Moon size={16} /> : <Sun size={16} />}
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium text-gray-900 dark:text-gray-100">
            Mode Gelap
          </span>
          <span className="block text-xs text-gray-500 dark:text-gray-400">
            {isDark ? "Aktif" : "Nonaktif"}
          </span>
        </span>
      </span>

      <span
        aria-hidden="true"
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          isDark ? "bg-primary-600" : "bg-gray-300 dark:bg-gray-700"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            isDark ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
