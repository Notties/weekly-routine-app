import { CalendarCheck } from "reicon-react";
import { cn } from "@/lib/utils";

/** โลโก้ตัวอักษรของแอป */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <span
        aria-hidden="true"
        className="grid size-6 place-items-center rounded-md bg-foreground text-background"
      >
        <CalendarCheck className="size-4" />
      </span>
      <span className="text-base font-semibold text-foreground">Weekly Routine</span>
    </span>
  );
}
