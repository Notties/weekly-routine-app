import { cn } from "@/lib/utils";
import { SITE_NAME } from "@/lib/site";

/** โลโก้แอป (รูปเดียวกับ src/app/icon.svg) + ชื่อ */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <svg viewBox="0 0 64 64" aria-hidden="true" className="size-6 text-primary">
        <rect width="64" height="64" rx="15" fill="currentColor" />
        <path d="M23 11v9M41 11v9" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <rect x="12" y="16" width="40" height="37" rx="9" fill="#fff" />
        <path
          d="M22.5 35.5l7 7 12.5-14"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-base font-semibold text-foreground">{SITE_NAME}</span>
    </span>
  );
}
