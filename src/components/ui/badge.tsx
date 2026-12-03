import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "danger" | "warning" | "secondary";
}

export function Badge({ variant = "default", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variant === "default" && "bg-primary-100 text-primary-800 dark:bg-primary-950 dark:text-primary-300",
        variant === "success" && "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
        variant === "danger" && "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
        variant === "warning" && "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
        variant === "secondary" && "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
        className,
      )}
      {...props}
    />
  );
}
