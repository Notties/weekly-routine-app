"use client";

import * as React from "react";
import type { DayLog, ISODate } from "@/data/types";
import type { HeatCell } from "@/lib/tracking";
import { cn } from "@/lib/utils";

const THAI_MONTHS = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

/** หัวคอลัมน์ — ตารางเริ่มที่วันอาทิตย์ (ตาม adherenceHistory) */
const WEEKDAYS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

function thaiShort(iso: ISODate): string {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${THAI_MONTHS[m - 1]}`;
}

function cellClass(pct: number | null): string {
  if (pct === null) return "bg-muted";
  if (pct >= 80) return "bg-chart-1";
  if (pct >= 50) return "bg-chart-1/60";
  if (pct > 0) return "bg-chart-1/30";
  return "bg-secondary";
}

/** ตาราง 8 สัปดาห์แบบเตี้ย (1 แถว = 1 สัปดาห์) — ยิ่งเข้มยิ่งทำครบ · แตะช่องเพื่อดูรายละเอียด */
export function AdherenceHeatmap({
  cells,
  log,
  todayISO,
}: {
  cells: HeatCell[];
  log: Record<ISODate, DayLog>;
  todayISO: string;
}) {
  const [selected, setSelected] = React.useState<ISODate | null>(null);
  const sel = selected ? cells.find((c) => c.date === selected) : null;
  const selWeight = selected ? log[selected]?.weightKg : undefined;

  return (
    <div>
      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground" aria-hidden="true">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((c) => (
          <button
            key={c.date}
            type="button"
            disabled={c.pct === null}
            onClick={() => setSelected(c.date)}
            aria-label={`${thaiShort(c.date)} ทำครบ ${c.pct ?? 0}%`}
            aria-pressed={selected === c.date}
            className={cn(
              "h-6 rounded-sm outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring",
              cellClass(c.pct),
              c.date === todayISO &&
                "ring-2 ring-foreground ring-offset-1 ring-offset-background",
              selected === c.date && "ring-2 ring-ring ring-offset-1 ring-offset-background"
            )}
          />
        ))}
      </div>

      <p className="mt-3 min-h-[1.5em] text-xs text-muted-foreground tabular-nums" aria-live="polite">
        {sel && sel.pct !== null && (
          <>
            {thaiShort(sel.date)} ·{" "}
            <span className="font-semibold text-foreground">{sel.pct}%</span>
            {selWeight != null && <> · น้ำหนัก {selWeight} กก.</>}
          </>
        )}
      </p>

      <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        <span>น้อย</span>
        <span className="size-2.5 rounded-[2px] bg-secondary" />
        <span className="size-2.5 rounded-[2px] bg-chart-1/30" />
        <span className="size-2.5 rounded-[2px] bg-chart-1/60" />
        <span className="size-2.5 rounded-[2px] bg-chart-1" />
        <span>มาก</span>
      </div>
    </div>
  );
}
