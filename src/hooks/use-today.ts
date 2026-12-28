"use client";

import * as React from "react";
import type { DayKey, ISODate } from "@/data/types";
import { todayInfo } from "@/lib/tracking";

export type Today = { iso: ISODate; key: DayKey };

/**
 * "วันนี้" ที่อัปเดตเองเมื่อข้ามเที่ยงคืน — เช็กทุกนาที และทันทีที่กลับมาที่แอป
 * (สลับแท็บ ปลดล็อกจอ) · ก่อน mount คืน null กัน hydration mismatch
 */
export function useToday(): Today | null {
  const [today, setToday] = React.useState<Today | null>(null);

  React.useEffect(() => {
    const update = () => {
      const next = todayInfo(new Date());
      setToday((prev) => (prev && prev.iso === next.iso ? prev : next));
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") update();
    };

    update();
    const id = setInterval(update, 60_000);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", update);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", update);
    };
  }, []);

  return today;
}
