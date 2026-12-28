import type * as React from "react";
import { AlertTriangle, CloseCircle, Sparkles } from "reicon-react";
import type { RecipeHint } from "@/lib/planner";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * ปุ่มกรองทรงเม็ดยา — tone "need" = สิ่งที่แผนยังขาด (พื้นส้มอ่อน)
 * พื้นที่กดขยายบนล่างด้วย ::after ให้นิ้วกดง่ายโดยที่ปุ่มยังดูเล็ก
 */
export function Chip({
  label,
  active,
  tone = "default",
  icon: Icon,
  onClick,
}: {
  label: string;
  active: boolean;
  tone?: "default" | "need";
  icon?: React.ComponentType<{ className?: string }>;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "relative flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm whitespace-nowrap outline-none transition-colors after:absolute after:inset-x-0 after:-inset-y-1 focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : tone === "need"
            ? "border-warning-foreground/40 bg-warning text-tag-orange-foreground"
            : "border-border bg-background text-foreground hover:bg-accent"
      )}
    >
      {Icon && <Icon className="size-4" />}
      {label}
      {active && <CloseCircle className="size-3.5 opacity-80" />}
    </button>
  );
}

/** ป้ายบนเมนู: เขียว = ช่วยเติมสิ่งที่ขาด · ส้ม = จะทำให้เกิน */
export function HintBadges({ hints, className }: { hints: RecipeHint[]; className?: string }) {
  if (hints.length === 0) return null;
  return (
    <span className={cn("mt-1.5 flex flex-wrap gap-1", className)}>
      {hints.map((h) => (
        <Badge key={h.text} variant={h.tone === "good" ? "green" : "orange"}>
          {h.tone === "good" ? <Sparkles className="size-3" /> : <AlertTriangle className="size-3" />}
          {h.text}
        </Badge>
      ))}
    </span>
  );
}
