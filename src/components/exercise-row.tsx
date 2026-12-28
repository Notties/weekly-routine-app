"use client";

import { Check, ChevronDown, ChevronRight, Timer } from "reicon-react";
import type { Exercise } from "@/data/types";
import { exerciseCues } from "@/data";
import { useAppStore } from "@/lib/store";
import { parseRestSeconds } from "@/lib/workout";
import { SetLogger } from "@/components/set-logger";
import { BulletList } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

/** จดเซ็ตของท่านี้ไว้แล้วหรือยัง (มีน้ำหนักหรือจำนวนครั้งอย่างน้อย 1 เซ็ต) */
export function isLogged(sets?: { kg: number; reps: number }[]): boolean {
  return !!sets?.some((s) => s.reps > 0 || s.kg > 0);
}

/**
 * การ์ดท่าออกกำลัง — ปุ่มจับเวลาพักกดได้ทันที
 * แตะการ์ดเพื่อกางช่องจดเซ็ต (วันนี้) และวิธีทำท่า · จดแล้วเลขลำดับเปลี่ยนเป็นเครื่องหมายถูก
 */
export function ExerciseRow({
  exercise,
  index,
  isToday = false,
  todayISO,
}: {
  exercise: Exercise;
  index: number;
  isToday?: boolean;
  todayISO?: string;
}) {
  const cues = exerciseCues[exercise.name];
  const startRest = useAppStore((s) => s.startRest);
  const saved = useAppStore((s) =>
    todayISO ? s.log[todayISO]?.lifts?.[exercise.name] : undefined
  );
  const restSec = parseRestSeconds(exercise.rest);
  const showLogger = isToday && !!todayISO;
  const hasCues = !!cues && cues.length > 0;
  const canExpand = showLogger || hasCues;
  const logged = showLogger && isLogged(saved);

  const info = (
    <>
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors",
          logged ? "bg-success-foreground text-background" : "bg-muted text-foreground"
        )}
      >
        {logged ? <Check className="size-4" /> : index + 1}
        {logged && <span className="sr-only">จดแล้ว</span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-foreground">{exercise.name}</span>
        <span className="block text-xs text-muted-foreground tabular-nums">
          {/* กิจกรรมครั้งเดียวไม่มีพัก (คาร์ดิโอ) ไม่ต้องบอกจำนวนเซ็ต */}
          {exercise.sets === 1 && restSec === null
            ? exercise.reps
            : `${exercise.sets} เซ็ต × ${exercise.reps}`}{" "}
          · {exercise.muscle}
        </span>
      </span>
      {canExpand && (
        <ChevronDown className="size-4 shrink-0 text-icon transition-transform duration-fast ease-smooth-out group-data-[state=open]/ex:rotate-180" />
      )}
    </>
  );

  return (
    <Collapsible
      className={cn(
        "rounded-xl border bg-background transition-colors duration-slow",
        logged ? "border-success-foreground/30 bg-success/30" : "border-border"
      )}
    >
      <div className="flex items-center gap-2 p-3">
        {canExpand ? (
          <CollapsibleTrigger className="group/ex flex min-h-10 min-w-0 flex-1 items-center gap-3 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {info}
          </CollapsibleTrigger>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-3">{info}</div>
        )}
        {restSec !== null && (
          <Button
            variant="outline"
            className="shrink-0 rounded-full bg-background"
            onClick={() => startRest(restSec)}
            aria-label={`เริ่มจับเวลาพัก ${exercise.rest}`}
          >
            <Timer data-icon="inline-start" className="text-icon" />
            <span className="tabular-nums">{exercise.rest}</span>
          </Button>
        )}
      </div>

      {canExpand && (
        <CollapsibleContent>
          <div className="flex flex-col gap-3 border-t border-border p-3">
            {showLogger && <SetLogger exercise={exercise} todayISO={todayISO!} />}
            {hasCues && (
              <Collapsible defaultOpen={!showLogger}>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="-ml-2 w-fit text-muted-foreground [&[data-state=open]>svg]:rotate-90"
                  >
                    <ChevronRight
                      data-icon="inline-start"
                      className="text-icon transition-transform duration-fast ease-smooth-out"
                    />
                    ดูวิธีทำท่า
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <BulletList items={cues} className="mt-1 mb-1" />
                </CollapsibleContent>
              </Collapsible>
            )}
          </div>
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}
