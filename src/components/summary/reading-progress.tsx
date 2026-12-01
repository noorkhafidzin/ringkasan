"use client";

import { useEffect, useRef } from "react";

/**
 * Reading progress bar that never triggers a React re-render.
 * Writes straight to the DOM on an animation frame, so scrolling stays at 60fps
 * even on low-end phones (the previous version re-rendered on every scroll event).
 */
export function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
      // Avoid layout/paint work: transform is compositor-only.
      bar.style.transform = `scaleX(${ratio})`;
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-[2.5px] overflow-hidden bg-gray-100"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left scale-x-0 bg-primary-600 will-change-transform"
      />
    </div>
  );
}
