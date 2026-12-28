"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/** บรรทัดบริบทของวันที่เลือก: "วันเสาร์ · วันพัก" + ป้ายวันนี้ หรือปุ่มกลับไปวันนี้ */
export function DayLine({
  label,
  typeLabel,
  isToday,
  onGoToday,
}: {
  label: string;
  typeLabel: string;
  isToday: boolean;
  /** ส่งมาเมื่อกำลังดูวันอื่นที่ไม่ใช่วันนี้ */
  onGoToday?: () => void;
}) {
  return (
    <div className="flex min-h-7 items-center justify-between gap-3 pt-2 pb-1">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>
          <span className="font-semibold text-foreground">วัน{label}</span> ·{" "}
          {typeLabel}
        </span>
        {isToday && (
          <Badge variant="info" className="text-xs">
            วันนี้
          </Badge>
        )}
      </p>
      {onGoToday && (
        <Button variant="link" size="xs" onClick={onGoToday}>
          กลับไปวันนี้
        </Button>
      )}
    </div>
  );
}
