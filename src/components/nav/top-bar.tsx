import { cn } from "@/lib/utils";

interface TopBarProps {
  title: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}

export function TopBar({ title, left, right, className }: TopBarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 items-center border-b border-gray-200 bg-white/95 px-4 backdrop-blur-sm",
        className,
      )}
    >
      <div className="flex flex-1 min-w-0 items-center gap-2">
        {left}
        <h1 className="flex-1 min-w-0 truncate font-semibold">{title}</h1>
        {right}
      </div>
    </header>
  );
}
