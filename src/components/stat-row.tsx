import * as React from "react";
import { cn } from "@/lib/utils";

const COLS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

/** ตัวเลขสรุปแถวเดียว ไม่มีกรอบ คั่นด้วยเส้นตั้ง (ป้ายบน · ค่าล่าง) */
export function StatRow({
  items,
  className,
}: {
  items: { label: string; value: React.ReactNode; unit?: string }[];
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid divide-x divide-border border-b border-border py-4 text-center",
        COLS[items.length] ?? "grid-cols-3",
        className
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-col items-center px-1">
          <dt className="text-xs text-muted-foreground">{item.label}</dt>
          <dd className="text-xl text-foreground tabular-nums">
            {item.value}
            {item.unit && (
              <span className="ml-0.5 text-xs text-muted-foreground">
                {item.unit}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
