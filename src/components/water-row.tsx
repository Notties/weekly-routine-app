"use client";

import { Drop, Drops, Minus, Plus } from "reicon-react";
import { IconTile } from "@/components/menu-visuals";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BOTTLE_ML = 1500;

/**
 * การ์ดน้ำดื่ม — วันนี้กด −/+ ทีละขวด 1.5 ลิตร · ไอคอนหยดน้ำบอกว่าดื่มไปกี่ขวดแล้ว
 */
export function WaterRow({
  litersPerDay,
  bottlesPerDay,
  tip,
  waterMl,
  editable,
  onAdd,
}: {
  litersPerDay: number;
  bottlesPerDay: number;
  tip: string;
  waterMl: number;
  editable: boolean;
  onAdd: (deltaMl: number) => void;
}) {
  const liters = waterMl / 1000;
  const drunk = Math.floor(waterMl / BOTTLE_ML);
  const done = waterMl >= litersPerDay * 1000;

  return (
    <div className="mt-3 rounded-2xl border border-border bg-background p-3">
      <div className="flex items-center gap-3">
        <IconTile icon={Drops} tone="blue" size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground">ดื่มน้ำ</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {editable ? (
              <>
                <span className={cn("font-semibold", done ? "text-tag-green-foreground" : "text-foreground")}>
                  {liters.toFixed(1)}
                </span>{" "}
                / {litersPerDay} ลิตร
              </>
            ) : (
              `เป้า ${litersPerDay} ลิตร (${bottlesPerDay} ขวด)`
            )}
          </p>
        </div>
        {editable && (
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
              aria-label="ลดน้ำ 1 ขวด"
              onClick={() => onAdd(-BOTTLE_ML)}
              disabled={waterMl <= 0}
            >
              <Minus />
            </Button>
            <Button
              size="icon"
              className="rounded-full"
              aria-label="เพิ่มน้ำ 1 ขวด"
              onClick={() => onAdd(BOTTLE_ML)}
            >
              <Plus />
            </Button>
          </div>
        )}
      </div>
      {editable && (
        <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: bottlesPerDay }, (_, i) => (
            <span
              key={i}
              className={cn(
                "flex h-8 flex-1 items-center justify-center rounded-lg transition-colors duration-slow",
                i < drunk ? "bg-tag-blue text-tag-blue-foreground" : "bg-muted text-icon"
              )}
            >
              <Drop className="size-4" />
            </span>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs text-muted-foreground">ขวดละ 1.5 ลิตร · {tip}</p>
    </div>
  );
}
