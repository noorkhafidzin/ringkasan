import { cn } from "@/lib/utils";

interface TopBarProps {
  title: string;
  subtitle?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
  /** Width of the inner row, so titles line up with the page container below. */
  contentClassName?: string;
  /** Optional progress element (e.g. <ReadingProgress />) pinned to the bottom edge. */
  progress?: React.ReactNode;
}

export function TopBar({
  title,
  subtitle,
  left,
  right,
  className,
  contentClassName,
  progress,
}: TopBarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 items-center border-b border-gray-200/90 bg-white/95 px-0 transition-shadow dark:border-gray-800 dark:bg-gray-950/95",
        className,
      )}
    >
      <div className={cn("mx-auto flex w-full max-w-5xl flex-1 min-w-0 items-center gap-2 px-3.5 sm:px-4", contentClassName)}>
        {left}
        <div className="flex-1 min-w-0">
          {subtitle && (
            <p className="truncate text-[11px] font-medium text-primary-600 leading-tight dark:text-primary-400">
              {subtitle}
            </p>
          )}
          <h1 className={cn("truncate font-semibold text-gray-900 dark:text-gray-100", subtitle ? "text-sm leading-snug" : "text-base")}>
            {title}
          </h1>
        </div>
        {right}
      </div>

      {progress}
    </header>
  );
}
