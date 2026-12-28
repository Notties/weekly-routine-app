import type { ResolvedDay, Meal, Workout } from "@/data/types";

export type TimelineKind =
  | "wake"
  | "meal"
  | "workout"
  | "prep"
  | "winddown"
  | "bedtime";

export type TimelineEntry = {
  /** เวลา "HH:MM" */
  time: string;
  /** เวลาในหน่วยนาที (ใช้เรียงลำดับ) */
  minutes: number;
  kind: TimelineKind;
  /** ป้าย/คำอธิบายสั้น ๆ */
  label?: string;
  /** รายละเอียดบรรทัดรอง (ใช้กับ prep) */
  detail?: string;
  meal?: Meal;
  /** ตำแหน่งของมื้อใน day.meals (ใช้เปิดแผ่นเปลี่ยนเมนูให้ตรงช่อง) */
  mealIndex?: number;
  workout?: Workout;
};

/** แปลง "HH:MM" เป็นจำนวนนาทีตั้งแต่เที่ยงคืน */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((n) => parseInt(n, 10));
  return h * 60 + (m || 0);
}

/** ลบนาทีออกจากเวลา "HH:MM" แล้วคืนค่าเป็น "HH:MM" (ไม่ข้ามวัน) */
function subtractMinutes(hhmm: string, delta: number): string {
  const total = Math.max(0, toMinutes(hhmm) - delta);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * สร้างไทม์ไลน์ทั้งวันเรียงตามเวลา:
 * ตื่น → มื้อต่าง ๆ → (บล็อกออกกำลังเฉพาะวันเวต/คาร์ดิโอ) →
 * (เตรียมของพรุ่งนี้ ถ้ามี prepNote) → ผ่อนคลายก่อนนอน → เข้านอน
 * การเรียงใช้เวลา (นาที) เป็นหลัก จึงแทรกบล็อกออกกำลังก่อนมื้อหลังเล่นโดยอัตโนมัติ
 */
export function buildTimeline(
  day: ResolvedDay,
  prepNote?: string | null
): TimelineEntry[] {
  const entries: TimelineEntry[] = [];

  // ตื่นนอน
  entries.push({
    time: day.sleep.wake,
    minutes: toMinutes(day.sleep.wake),
    kind: "wake",
    label: "ตื่นนอน",
  });

  // มื้ออาหาร
  day.meals.forEach((meal, mealIndex) => {
    entries.push({
      time: meal.time,
      minutes: toMinutes(meal.time),
      kind: "meal",
      meal,
      mealIndex,
    });
  });

  // บล็อกออกกำลัง (เฉพาะวันที่มี workout)
  if (day.workout) {
    entries.push({
      time: day.workout.time.start,
      minutes: toMinutes(day.workout.time.start),
      kind: "workout",
      label: day.title,
      workout: day.workout,
    });
  }

  // เตรียมของพรุ่งนี้ (45 นาทีก่อนเข้านอน) — เช่น ย้ายถุงเนื้อลงช่องเย็น
  if (prepNote) {
    const prepTime = subtractMinutes(day.sleep.bedtime, 45);
    entries.push({
      time: prepTime,
      minutes: toMinutes(prepTime),
      kind: "prep",
      label: "เตรียมของพรุ่งนี้",
      detail: prepNote,
    });
  }

  // ผ่อนคลายก่อนนอน (30 นาทีก่อนเข้านอน)
  const windDownTime = subtractMinutes(day.sleep.bedtime, 30);
  entries.push({
    time: windDownTime,
    minutes: toMinutes(windDownTime),
    kind: "winddown",
    label: "ผ่อนคลายก่อนนอน",
  });

  // เข้านอน
  entries.push({
    time: day.sleep.bedtime,
    minutes: toMinutes(day.sleep.bedtime),
    kind: "bedtime",
    label: "เข้านอน",
  });

  // เรียงตามเวลา (Array.prototype.sort เสถียรใน engine สมัยใหม่)
  return entries.sort((a, b) => a.minutes - b.minutes);
}

/**
 * หารายการ "ตอนนี้" = รายการสุดท้ายที่ถึงเวลาแล้ว (minutes <= nowMin)
 * ยังไม่ถึงรายการแรก (เช่น ก่อนตื่น) คืน -1 · entries ต้องเรียงตามเวลาแล้ว
 */
export function currentEntryIndex(
  entries: TimelineEntry[],
  nowMin: number
): number {
  let current = -1;
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].minutes <= nowMin) current = i;
    else break;
  }
  return current;
}

export type DayProgress = {
  /** สัดส่วนเวลาที่ผ่านไปตั้งแต่รายการแรก (ตื่น) ถึงรายการสุดท้าย (นอน) 0–1 */
  pct: number;
  /** รายการถัดไปที่ยังไม่ถึง (-1 = หมดวันแล้ว) */
  nextIndex: number;
  /** อีกกี่นาทีถึงรายการถัดไป */
  minutesToNext: number;
};

/** ความคืบหน้าของวันตามเวลาตอนนี้ · entries ต้องเรียงตามเวลาแล้ว */
export function dayProgress(entries: TimelineEntry[], nowMin: number): DayProgress {
  if (entries.length === 0) return { pct: 0, nextIndex: -1, minutesToNext: 0 };
  const start = entries[0].minutes;
  const end = entries[entries.length - 1].minutes;
  const span = Math.max(1, end - start);
  const pct = Math.min(1, Math.max(0, (nowMin - start) / span));
  const nextIndex = entries.findIndex((e) => e.minutes > nowMin);
  return {
    pct,
    nextIndex,
    minutesToNext: nextIndex === -1 ? 0 : entries[nextIndex].minutes - nowMin,
  };
}

/** นาที → ข้อความสั้น เช่น 45 → "45 นาที" · 135 → "2 ชม. 15 นาที" · 120 → "2 ชม." */
export function formatDuration(min: number): string {
  const m = Math.max(0, Math.round(min));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0) return `${r} นาที`;
  return r === 0 ? `${h} ชม.` : `${h} ชม. ${r} นาที`;
}

/** นาทีของวัน → "HH:MM" */
export function toHHMM(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
