"use client";

import { useEffect } from "react";

/**
 * Print routes always preview in light mode. The saved theme may put `.dark`
 * on <html>; removing it here keeps the paper preview and the print output
 * consistent, then restores the reader's choice on the way out.
 */
export function PrintTheme() {
  useEffect(() => {
    const root = document.documentElement;
    const wasDark = root.classList.contains("dark");
    root.classList.remove("dark");
    return () => {
      if (wasDark) root.classList.add("dark");
    };
  }, []);

  return null;
}
