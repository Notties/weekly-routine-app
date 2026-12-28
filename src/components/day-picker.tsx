"use client";

import { week } from "@/data";
import type { DayKey } from "@/data/types";
import { dayTypeInfo } from "@/components/day-type-badge";
import { cn } from "@/lib/utils";

/** แถบเลือกวัน 7 ช่อง — ตัวอักษรย่ออย่างเดียว · วันที่เลือกพื้นเข้ม · จุดสี accent = วันนี้ */
export function DayPicker({
  selected,
  today,
  onSelect,
}: {
  selected: DayKey;
  today?: DayKey | null;
  onSelect: (key: DayKey) => void;
}) {
  return (
    <nav aria-label="เลือกวัน">
      <div className="grid grid-cols-7 gap-1">
        {week.map((day) => {
          const active = day.key === selected;
          const isToday = day.key === today;
          const { label } = dayTypeInfo(day.type);
          return (
            <button
              key={day.key}
              type="button"
              aria-pressed={active}
              aria-current={isToday ? "date" : undefined}
              aria-label={`วัน${day.label} — ${label}${isToday ? " (วันนี้)" : ""}`}
              onClick={() => onSelect(day.key)}
              className={cn(
                "flex h-10 flex-col items-center justify-center gap-0.5 rounded-md text-sm font-medium outline-none",
                "transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-accent"
              )}
            >
              <span>{day.short}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "size-1 rounded-full",
                  isToday
                    ? active
                      ? "bg-background"
                      : "bg-primary"
                    : "bg-transparent"
                )}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
