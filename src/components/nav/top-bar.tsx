import { cn } from "@/lib/utils";

interface TopBarProps {
  title: string;
  subtitle?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
  progress?: number;
}

export function TopBar({ title, subtitle, left, right, className, progress }: TopBarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 items-center border-b border-gray-200/90 bg-white/95 px-3.5 sm:px-4 backdrop-blur-md transition-shadow",
        className,
      )}
    >
      <div className="flex flex-1 min-w-0 items-center gap-2">
        {left}
        <div className="flex-1 min-w-0">
          {subtitle && (
            <p className="truncate text-[11px] font-medium text-primary-600 leading-tight">
              {subtitle}
            </p>
          )}
          <h1 className={cn("truncate font-semibold text-gray-900", subtitle ? "text-sm leading-snug" : "text-base")}>
            {title}
          </h1>
        </div>
        {right}
      </div>

      {progress !== undefined && (
        <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-gray-100 overflow-hidden">
          <div
            className="h-full bg-primary-600 transition-[width] duration-150 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </header>
  );
}
