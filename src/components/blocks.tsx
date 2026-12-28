import { cn } from "@/lib/utils";

/** รายการขั้นตอน 1-2-3 (มีเลขนำหน้า) */
export function StepList({
  steps,
  className,
}: {
  steps: string[];
  className?: string;
}) {
  if (!steps.length) return null;
  return (
    <ol className={cn("flex flex-col gap-2", className)}>
      {steps.map((step, i) => (
        <li key={i} className="flex gap-2.5 text-sm text-muted-foreground">
          <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-2xs font-medium text-foreground tabular-nums">
            {i + 1}
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}

/** รายการแบบจุด (วอร์มอัพ/คูลดาวน์/ทิป) */
export function BulletList({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  if (!items.length) return null;
  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5 text-sm text-muted-foreground">
          <span
            aria-hidden="true"
            className="mt-[0.6em] size-1 shrink-0 rounded-full bg-faint-foreground"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
