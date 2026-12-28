"use client";

import * as React from "react";

/**
 * นาทีของวันตอนนี้ (0–1439) — อัปเดตตรงต้นนาที และทันทีที่กลับมาที่แอป
 * ก่อน mount คืน null กัน hydration mismatch
 */
export function useNowMinutes(): number | null {
  const [now, setNow] = React.useState<number | null>(null);

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      const d = new Date();
      setNow(d.getHours() * 60 + d.getMinutes());
    };
    const schedule = () => {
      const d = new Date();
      const msToNextMinute = 60_000 - (d.getSeconds() * 1000 + d.getMilliseconds());
      timer = setTimeout(() => {
        update();
        schedule();
      }, msToNextMinute + 50);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") update();
    };
    update();
    schedule();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return now;
}
