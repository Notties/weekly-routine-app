"use client";

import * as React from "react";
import {
  AlarmClock,
  Check,
  ChevronRight,
  Dumbbell,
  Fridge,
  Meditation,
  MoonSleep,
  Run,
} from "reicon-react";
import type { ResolvedDay } from "@/data/types";
import {
  buildTimeline,
  currentEntryIndex,
  dayProgress,
  formatDuration,
  toHHMM,
  type TimelineEntry,
} from "@/lib/timeline";
import { useNowMinutes } from "@/hooks/use-now-minutes";
import { SLOT_VISUAL, type Tone } from "@/components/menu-visuals";
import { cn } from "@/lib/utils";

type IconType = React.ComponentType<{ className?: string }>;

const TONE_DOT: Record<Tone, string> = {
  yellow: "bg-tag-yellow text-tag-yellow-foreground",
  orange: "bg-tag-orange text-tag-orange-foreground",
  blue: "bg-tag-blue text-tag-blue-foreground",
  purple: "bg-tag-purple text-tag-purple-foreground",
  green: "bg-tag-green text-tag-green-foreground",
  pink: "bg-tag-pink text-tag-pink-foreground",
  red: "bg-tag-red text-tag-red-foreground",
  gray: "bg-tag-gray text-tag-gray-foreground",
  brown: "bg-tag-brown text-tag-brown-foreground",
};

/** ไอคอน + โทนสีของแต่ละรายการ */
function entryVisual(entry: TimelineEntry, day: ResolvedDay): { icon: IconType; tone: Tone } {
  switch (entry.kind) {
    case "wake":
      return { icon: AlarmClock, tone: "yellow" };
    case "meal":
      return entry.meal ? SLOT_VISUAL[entry.meal.slot] : { icon: AlarmClock, tone: "gray" };
    case "workout":
      return day.type === "weights" ? { icon: Dumbbell, tone: "purple" } : { icon: Run, tone: "green" };
    case "prep":
      return { icon: Fridge, tone: "blue" };
    case "winddown":
      return { icon: Meditation, tone: "green" };
    default:
      return { icon: MoonSleep, tone: "blue" };
  }
}

/** บรรทัดรองของแต่ละรายการ (เมนู / ชั่วโมงนอน / รายละเอียดเตรียมของ) */
function subtitle(entry: TimelineEntry, day: ResolvedDay): string | null {
  switch (entry.kind) {
    case "meal":
      return entry.meal ? `${entry.meal.emoji} ${entry.meal.menu}` : null;
    case "workout":
      return entry.workout
        ? `${day.title} · ${entry.workout.exercises.length} ท่า · ถึง ${entry.workout.time.end}`
        : null;
    case "prep":
      return entry.detail ?? null;
    case "wake":
      return `นอน ${day.sleep.hours} ชม.`;
    case "bedtime":
      return `ตื่น ${day.sleep.wake}`;
    default:
      return null;
  }
}

/** ชื่อสั้นของรายการ — ออกกำลังใช้ชนิดวัน (เล่นเวต/คาร์ดิโอ) ส่วนชื่อโปรแกรมยาว ๆ ไปอยู่บรรทัดรอง */
function entryTitle(entry: TimelineEntry, day: ResolvedDay): string {
  if (entry.kind === "meal") return entry.meal?.name ?? "";
  if (entry.kind === "workout") return day.type === "weights" ? "เล่นเวต" : "คาร์ดิโอ";
  return entry.label ?? "";
}

/** การ์ดบนสุด (วันนี้): นาฬิกา + ตอนนี้ทำอะไร + รายการถัดไป + แถบความคืบหน้าของวัน */
function NowCard({
  nowMin,
  timeline,
  current,
  day,
}: {
  nowMin: number;
  timeline: TimelineEntry[];
  current: number;
  day: ResolvedDay;
}) {
  const p = dayProgress(timeline, nowMin);
  const next = p.nextIndex >= 0 ? timeline[p.nextIndex] : null;
  const first = timeline[0];
  const last = timeline[timeline.length - 1];
  const nowEntry = current >= 0 ? timeline[current] : null;
  const status = !nowEntry ? "ยังไม่ถึงเวลาตื่น" : next ? entryTitle(nowEntry, day) : "หมดวันแล้ว ฝันดีนะ";
  const NowIcon = nowEntry ? entryVisual(nowEntry, day).icon : AlarmClock;
  return (
    <div className="mt-2 rounded-2xl bg-muted p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-4xl font-semibold tracking-tight text-foreground tabular-nums">{toHHMM(nowMin)}</p>
        <div className="flex min-w-0 items-center gap-2 rounded-full bg-background py-1.5 pr-3 pl-2">
          <NowIcon className="size-4 shrink-0 text-primary" />
          <span className="truncate text-sm font-medium text-foreground">{status}</span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="วันนี้ผ่านไปแล้ว"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(p.pct * 100)}
        className="relative mt-4 h-2 w-full rounded-full bg-background"
      >
        <div
          className="h-full rounded-full bg-chart-1 transition-[width] duration-slow ease-smooth-out"
          style={{ width: `${p.pct * 100}%` }}
        />
        {/* จุดของแต่ละรายการบนแถบ */}
        {timeline.map((e, i) => {
          const at = (e.minutes - first.minutes) / Math.max(1, last.minutes - first.minutes);
          return (
            <span
              key={i}
              aria-hidden="true"
              className={cn(
                "absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full",
                e.minutes <= nowMin ? "bg-background" : "bg-icon/50"
              )}
              style={{ left: `${at * 100}%` }}
            />
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>ตื่น {first.time}</span>
        <span>ผ่านไป {Math.round(p.pct * 100)}%</span>
        <span>นอน {last.time}</span>
      </div>

      {next && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-background px-3 py-2">
          <p className="min-w-0 truncate text-sm text-foreground">
            <span className="text-muted-foreground">ต่อไป </span>
            <span className="font-medium">{entryTitle(next, day)}</span>{" "}
            <span className="text-muted-foreground tabular-nums">{next.time}</span>
          </p>
          <span className="shrink-0 text-xs font-medium text-primary tabular-nums">
            อีก {formatDuration(p.minutesToNext)}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * ไทม์ไลน์ของวันจากบนลงล่าง — เส้นด้านซ้ายเป็นสีเมื่อผ่านไปแล้ว มีเส้น "ตอนนี้" แทรกตามเวลาจริง
 * แตะมื้อ → แผ่นเปลี่ยนเมนูของมื้อนั้น · แตะออกกำลัง → หน้าออกกำลัง
 */
export function TimelineView({
  day,
  isToday = false,
  prepNote,
  onOpenMeal,
  onOpenWorkout,
  mealsDone,
  workoutDone = false,
}: {
  day: ResolvedDay;
  isToday?: boolean;
  /** โน้ตเตรียมของพรุ่งนี้ (เช่น ย้ายถุงเนื้อ) — null/ไม่ส่ง = ไม่มีรายการ */
  prepNote?: string | null;
  /** แตะแถวมื้อ — ส่งตำแหน่งของมื้อใน day.meals */
  onOpenMeal?: (mealIndex: number) => void;
  onOpenWorkout?: () => void;
  /** มื้อที่ติ๊กกินแล้ว (วันนี้) */
  mealsDone?: Record<number, true>;
  workoutDone?: boolean;
}) {
  const timeline = buildTimeline(day, prepNote);
  const nowMin = useNowMinutes();
  // null = ไม่แสดงสถานะเวลา (วันอื่น หรือยังไม่ mount)
  const live = isToday && nowMin !== null;
  const current = live ? currentEntryIndex(timeline, nowMin) : null;

  const isDone = (e: TimelineEntry) =>
    isToday &&
    ((e.kind === "meal" && e.mealIndex !== undefined && !!mealsDone?.[e.mealIndex]) ||
      (e.kind === "workout" && workoutDone));

  return (
    <>
      {live ? (
        <NowCard nowMin={nowMin} timeline={timeline} current={current!} day={day} />
      ) : (
        <div className="mt-2 flex items-center justify-between rounded-2xl bg-muted px-4 py-3 text-sm">
          <span className="text-muted-foreground">{timeline.length} รายการ</span>
          <span className="text-muted-foreground tabular-nums">
            ตื่น {day.sleep.wake} · นอน {day.sleep.bedtime}
          </span>
        </div>
      )}

      <ol className="mt-4">
        {timeline.map((entry, i) => {
          const past = current !== null && i <= current;
          const isNow = current !== null && i === current;
          const done = isDone(entry);
          const v = entryVisual(entry, day);
          const sub = subtitle(entry, day);
          const mealIndex = entry.mealIndex;
          const onOpen =
            entry.kind === "meal" && onOpenMeal && mealIndex !== undefined
              ? () => onOpenMeal(mealIndex)
              : entry.kind === "workout"
                ? onOpenWorkout
                : undefined;
          // เส้นใต้จุด: เป็นสีถ้ารายการนี้ผ่านไปแล้ว (ช่วงถึงเส้น "ตอนนี้" ก็นับว่าผ่าน)
          const lineBelow = past;
          const lineAbove = past;
          const isLast = i === timeline.length - 1;
          const showNowAfter = current !== null && nowMin !== null && i === current && !isLast;
          const showNowBefore = current === -1 && i === 0 && nowMin !== null;

          const content = (
            <span
              className={cn(
                "flex min-w-0 flex-1 items-start gap-2 rounded-xl px-3 py-2.5 text-left transition-colors",
                isNow && "bg-info",
                onOpen && "hover:bg-accent"
              )}
            >
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block text-sm font-medium",
                    past && !isNow ? "text-muted-foreground" : "text-foreground"
                  )}
                >
                  {entryTitle(entry, day)}
                  {done && <span className="ml-1.5 text-xs font-normal text-tag-green-foreground">เสร็จแล้ว</span>}
                </span>
                {sub && (
                  <span className={cn("block text-xs", isNow ? "text-accent-foreground" : "text-muted-foreground")}>
                    {sub}
                  </span>
                )}
              </span>
              {onOpen && <ChevronRight className="mt-0.5 size-4 shrink-0 text-icon" />}
            </span>
          );

          return (
            <React.Fragment key={i}>
              {showNowBefore && <NowMarker nowMin={nowMin!} filledAbove={false} />}
              <li className="flex gap-2">
                <time
                  className={cn(
                    "w-11 shrink-0 pt-3 text-right text-xs font-semibold tabular-nums",
                    isNow ? "text-primary" : past ? "text-muted-foreground" : "text-foreground"
                  )}
                >
                  {entry.time}
                </time>
                {/* ราง: เส้นบน · จุดไอคอน · เส้นล่าง */}
                <span className="relative flex w-8 shrink-0 flex-col items-center" aria-hidden="true">
                  <span className={cn("h-2.5 w-0.5", i === 0 ? "bg-transparent" : lineAbove ? "bg-chart-1" : "bg-border")} />
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
                      done
                        ? "bg-success-foreground text-background"
                        : past && !isNow
                          ? "bg-muted text-icon"
                          : TONE_DOT[v.tone],
                      isNow && "ring-4 ring-info"
                    )}
                  >
                    {done ? <Check className="size-4" /> : <v.icon className="size-4" />}
                  </span>
                  {!isLast && (
                    <span className={cn("w-0.5 flex-1", lineBelow ? "bg-chart-1" : "bg-border")} />
                  )}
                </span>
                {onOpen ? (
                  <button
                    type="button"
                    onClick={onOpen}
                    className="flex min-w-0 flex-1 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {content}
                  </button>
                ) : (
                  <div className="flex min-w-0 flex-1">{content}</div>
                )}
              </li>
              {showNowAfter && <NowMarker nowMin={nowMin!} filledAbove />}
            </React.Fragment>
          );
        })}
      </ol>
    </>
  );
}

/** เส้น "ตอนนี้" ที่แทรกระหว่างรายการ */
function NowMarker({ nowMin, filledAbove }: { nowMin: number; filledAbove: boolean }) {
  return (
    <li className="flex items-center gap-2" aria-label={`ตอนนี้ ${toHHMM(nowMin)}`}>
      <span className="w-11 shrink-0 text-right text-xs font-semibold text-primary tabular-nums">
        {toHHMM(nowMin)}
      </span>
      <span className="relative flex h-8 w-8 shrink-0 flex-col items-center" aria-hidden="true">
        <span className={cn("w-0.5 flex-1", filledAbove ? "bg-chart-1" : "bg-transparent")} />
        <span className="relative flex size-3 items-center justify-center">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/40" />
          <span className="relative size-2.5 rounded-full bg-primary ring-2 ring-background" />
        </span>
        <span className="w-0.5 flex-1 bg-border" />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2 px-1">
        <span className="rounded-full bg-primary px-2 py-0.5 text-2xs font-semibold text-primary-foreground">
          ตอนนี้
        </span>
        <span className="h-px flex-1 bg-primary/40" />
      </span>
    </li>
  );
}
