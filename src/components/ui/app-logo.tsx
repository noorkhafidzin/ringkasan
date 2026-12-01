import { cn } from "@/lib/utils";

interface AppLogoProps {
  className?: string;
  size?: number;
}

export function AppLogo({ className, size = 32 }: AppLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      aria-label="Logo Ringkasan Belajar"
    >
      <rect
        x="13"
        y="15"
        width="102"
        height="98"
        rx="23"
        fill="#2563EB"
        opacity=".10"
      />

      <path
        d="M64 38C52 27 35 27 23 32v57 c14-5 29-4 41 7 12-11 27-12 41-7V32 C93 27 76 27 64 38Z"
        fill="#2563EB"
        stroke="#2563EB"
        strokeWidth="4"
        strokeLinejoin="round"
      />

      <path
        d="M64 39v56"
        stroke="#fff"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      <path
        d="M34 47c9-3 17-1 22 3 M34 59c8-2 15-1 22 3 M73 49c7-4 14-5 21-3 M73 62c7-3 14-4 21-2"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      <circle
        cx="94"
        cy="30"
        r="17"
        fill="#F59E0B"
        stroke="#fff"
        strokeWidth="3"
      />

      <path
        d="m94 20 3.2 6.5 7.2 1 -5.2 5.1 1.2 7.2-6.4-3.4 -6.4 3.4 1.2-7.2-5.2-5.1 7.2-1Z"
        fill="#fff"
      />
    </svg>
  );
}
