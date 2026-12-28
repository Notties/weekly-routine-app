"use client";

import * as React from "react";
import { Timer, Plus, X } from "reicon-react";
import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";

/** เสียงบี๊บสั้น + สั่น เมื่อพักครบ (optional — ไม่มีก็เงียบ ไม่ throw) */
function notifyDone() {
  try {
    navigator.vibrate?.([200, 90, 200]);
  } catch {
    /* ไม่รองรับ vibrate */
  }
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.value = 880;
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    osc.start(t);
    osc.stop(t + 0.46);
    osc.onended = () => ctx.close();
  } catch {
    /* ไม่รองรับ Web Audio */
  }
}

/** แถบจับเวลาพักระหว่างเซ็ต — ลอยเหนือแถบเมนูล่าง */
export function RestTimerBar() {
  const endsAt = useAppStore((s) => s.restEndsAt);
  const total = useAppStore((s) => s.restTotal);
  const addRest = useAppStore((s) => s.addRest);
  const stopRest = useAppStore((s) => s.stopRest);

  const [now, setNow] = React.useState(() => Date.now());
  const doneRef = React.useRef(false);

  // เดินนาฬิกาเฉพาะตอนมี timer (interval อัปเดต now ทุก 200ms)
  React.useEffect(() => {
    if (!endsAt) return;
    doneRef.current = false;
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [endsAt]);

  // ครบเวลา → เตือน + ปิดเองใน 4 วิ
  React.useEffect(() => {
    if (!endsAt || doneRef.current) return;
    if (now >= endsAt) {
      doneRef.current = true;
      notifyDone();
      const id = setTimeout(() => stopRest(), 4000);
      return () => clearTimeout(id);
    }
  }, [now, endsAt, stopRest]);

  if (!endsAt || !total) return null;

  const remainingMs = Math.max(0, endsAt - now);
  const remaining = Math.ceil(remainingMs / 1000);
  const pct = Math.max(0, Math.min(100, (remainingMs / (total * 1000)) * 100));
  const done = remainingMs <= 0;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom))] z-40">
      <div className="pointer-events-auto mx-auto w-full max-w-md px-3 pb-3">
        <div className="animate-page-in overflow-hidden rounded-xl bg-popover shadow-popover">
          <div className="h-1 w-full bg-secondary">
            <div
              className="h-full bg-chart-1 transition-[width] duration-200 ease-linear"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center gap-3 px-3 py-2.5">
            <Timer className="size-5 shrink-0 text-icon" />
            <div className="min-w-0 flex-1">
              {done ? (
                <p className="text-sm font-semibold">หมดเวลาพัก ไปต่อเลย</p>
              ) : (
                <p className="flex items-baseline gap-1.5">
                  <span className="text-xl font-semibold tabular-nums">
                    {remaining}
                  </span>
                  <span className="text-xs text-muted-foreground">วินาที</span>
                </p>
              )}
              <p className="sr-only" aria-live="polite">
                {done ? "พักครบแล้ว" : ""}
              </p>
            </div>
            {!done && (
              <Button variant="outline" size="sm" onClick={() => addRest(15)}>
                <Plus data-icon="inline-start" />
                15 วิ
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="หยุดจับเวลา"
              onClick={stopRest}
              className="text-icon hover:text-foreground"
            >
              <X />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
