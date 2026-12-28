import { Check, ChevronRight } from "reicon-react";
import type { MenuSet } from "@/data/types";
import type { SetTier } from "@/lib/menu-sets";
import { baht } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** ป้ายระดับงบเทียบชุดเริ่มต้น — ชุดกลาง ๆ ไม่มีป้าย */
export function TierBadge({ tier }: { tier: SetTier }) {
  if (tier === "save") return <Badge variant="green">ประหยัด</Badge>;
  if (tier === "premium") return <Badge variant="orange">พรีเมียม</Badge>;
  return null;
}

/** แถวชุดเมนู: ไทล์อีโมจิ · ชื่อ + ป้ายงบ · เมนูเด่น · งบกับโปรตีน — แตะทั้งแถวเพื่อเปิดรายละเอียด */
export function MenuSetRow({
  set,
  cost,
  avgProtein,
  tier,
  active,
  manual,
  onOpen,
}: {
  set: MenuSet;
  cost: number;
  avgProtein: number;
  tier: SetTier;
  active: boolean;
  /** จำนวนมื้อที่ผู้ใช้สลับเอง (นับเฉพาะชุดที่ใช้อยู่) */
  manual: number;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "flex w-full items-center gap-3 border-b border-border py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        active && "rounded-md border-transparent bg-muted px-3"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-lg text-xl",
          active ? "bg-background ring-1 ring-border" : "bg-muted"
        )}
      >
        {set.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="min-w-0 text-base font-medium text-foreground">
            {set.name}
          </span>
          <TierBadge tier={tier} />
          {active && (
            <Badge variant="success">
              <Check data-icon="inline-start" />
              กำลังใช้
            </Badge>
          )}
        </span>
        <span className="block truncate text-sm text-muted-foreground">
          {set.highlights.join(" · ")}
        </span>
        <span className="block text-xs text-muted-foreground tabular-nums">
          {baht(cost)}/สัปดาห์ · โปรตีน {avgProtein} g/วัน
          {active && manual > 0 && ` · เปลี่ยนเอง ${manual} มื้อ`}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-icon" />
    </button>
  );
}
