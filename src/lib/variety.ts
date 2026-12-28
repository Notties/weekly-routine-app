import type { Day, DayKey, MealSlot, Recipe } from "@/data/types";
import { isEmptyMeal, recipesForSlot, resolveDay, resolveRecipeId, swapKey } from "./meals";
import { sumMacros } from "./nutrition";

// ───────────────────────────────────────────────────────────
// ความหลากหลายของเมนู: "วันติดกัน" เรียง จ → อา แล้ววนกลับ จ ของสัปดาห์ถัดไป
// เทียบเฉพาะมื้อชนิดเดียวกัน (slot) ที่มีทั้งสองวัน
// ───────────────────────────────────────────────────────────

function dayIndex(week: Day[], day: DayKey): number {
  const i = week.findIndex((d) => d.key === day);
  if (i === -1) throw new Error(`ไม่พบวัน ${day}`);
  return i;
}

/** วันก่อนหน้า (จันทร์ → อาทิตย์ของสัปดาห์ก่อน) */
export function prevDay(week: Day[], day: DayKey): Day {
  return week[(dayIndex(week, day) - 1 + week.length) % week.length];
}

/** วันถัดไป (อาทิตย์ → จันทร์ของสัปดาห์ถัดไป) */
export function nextDay(week: Day[], day: DayKey): Day {
  return week[(dayIndex(week, day) + 1) % week.length];
}

/** recipeId ที่ใช้จริงของ slot ในวันนั้น (รวม swaps) — null ถ้าวันนั้นไม่มี slot นี้ */
export function recipeAt(
  week: Day[],
  swaps: Record<string, string>,
  day: DayKey,
  slot: MealSlot
): string | null {
  const d = week[dayIndex(week, day)];
  const i = d.meals.findIndex((m) => m.slot === slot);
  if (i === -1) return null;
  return resolveRecipeId(d.key, i, d.meals[i], swaps);
}

export type RepeatSide = "yesterday" | "tomorrow" | null;

/** ถ้า (day, slot) ใช้ recipeId จะซ้ำกับ slot เดียวกันของเมื่อวานหรือพรุ่งนี้ไหม (เช็กเมื่อวานก่อน) */
export function neighborRepeat(
  week: Day[],
  swaps: Record<string, string>,
  day: DayKey,
  slot: MealSlot,
  recipeId: string
): RepeatSide {
  if (recipeAt(week, swaps, prevDay(week, day).key, slot) === recipeId) {
    return "yesterday";
  }
  if (recipeAt(week, swaps, nextDay(week, day).key, slot) === recipeId) {
    return "tomorrow";
  }
  return null;
}

/** โปรตีนรวมของวันตามแผน ถ้าช่อง index ใช้ recipeId (ไม่นับอาหารนอกแผน) */
export function dayProteinWith(
  week: Day[],
  swaps: Record<string, string>,
  day: DayKey,
  index: number,
  recipeId: string
): number {
  const d = week[dayIndex(week, day)];
  const resolved = resolveDay(d, { ...swaps, [swapKey(day, index)]: recipeId });
  return sumMacros(resolved.meals.map((m) => m.macros)).protein;
}

/** เมนูที่อยู่ในช่องนี้ตอนนี้ (รวม swaps) ซ้ำกับมื้อเดียวกันของเมื่อวานหรือพรุ่งนี้ไหม */
export function slotRepeat(
  week: Day[],
  swaps: Record<string, string>,
  day: DayKey,
  index: number
): RepeatSide {
  const dm = week[dayIndex(week, day)].meals[index];
  if (!dm) return null;
  const id = resolveRecipeId(day, index, dm, swaps);
  if (isEmptyMeal(id)) return null;
  return neighborRepeat(week, swaps, day, dm.slot, id);
}

/** ครั้งที่เมนูนี้อยู่ในแผนทั้งสัปดาห์ ไม่นับช่อง (day, index) ที่กำลังจะเปลี่ยน */
export function weekUseCount(
  week: Day[],
  swaps: Record<string, string>,
  recipeId: string,
  except?: { day: DayKey; index: number }
): number {
  let n = 0;
  for (const d of week) {
    d.meals.forEach((dm, i) => {
      if (except && except.day === d.key && except.index === i) return;
      if (resolveRecipeId(d.key, i, dm, swaps) === recipeId) n++;
    });
  }
  return n;
}

/** เมนูเดียวกันใช้ได้ไม่เกินกี่ครั้งต่อสัปดาห์ */
export const MAX_WEEKLY_REPEATS = 2;

export type SwapOption = {
  recipe: Recipe;
  /** ซ้ำกับมื้อเดียวกันของเมื่อวานหรือพรุ่งนี้ */
  repeat: RepeatSide;
  /** ครั้งที่อยู่ในแผนสัปดาห์นี้แล้ว (ไม่นับช่องนี้) */
  weekCount: number;
  /** เปลี่ยนแล้วโปรตีนของวันต่ำกว่าเป้า */
  lowProtein: boolean;
};

/**
 * ตัวเลือกในแผ่นเปลี่ยนเมนู: ทุกเมนูในคลังของ slot นั้น ยกเว้นเมนูตอนนี้
 * เรียง [ไม่ซ้ำและโปรตีนถึงเป้า] → [โปรตีนไม่ถึงเป้า] → [ซ้ำวันติดกันหรือใช้ครบ 2 ครั้งแล้ว] ในกลุ่มเดียวกันคงลำดับคลัง
 */
export function swapOptions(
  week: Day[],
  swaps: Record<string, string>,
  day: DayKey,
  index: number,
  minProtein: number
): SwapOption[] {
  const d = week[dayIndex(week, day)];
  const dm = d.meals[index];
  const current = resolveRecipeId(day, index, dm, swaps);
  const options = recipesForSlot(dm.slot)
    .filter((r) => r.id !== current)
    .map((recipe) => ({
      recipe,
      repeat: neighborRepeat(week, swaps, day, dm.slot, recipe.id),
      weekCount: weekUseCount(week, swaps, recipe.id, { day, index }),
      lowProtein: dayProteinWith(week, swaps, day, index, recipe.id) < minProtein,
    }));
  const rank = (o: SwapOption) =>
    o.repeat || o.weekCount >= MAX_WEEKLY_REPEATS ? 2 : o.lowProtein ? 1 : 0;
  // Array.prototype.sort เสถียร — ในกลุ่มเดียวกันคงลำดับคลัง
  return options.sort((a, b) => rank(a) - rank(b));
}

export type ConsecutiveRepeat = {
  day: DayKey;
  next: DayKey;
  slot: MealSlot;
  recipeId: string;
};

/** เมนูเดิมใน slot เดียวกันของสองวันติดกัน (รวม อา → จ) จาก recipeId รายวันแบบ MenuSet.meals */
export function consecutiveRepeats(
  meals: Record<DayKey, string[]>,
  week: Day[]
): ConsecutiveRepeat[] {
  const at = (day: Day, slot: MealSlot): string | null => {
    const i = day.meals.findIndex((m) => m.slot === slot);
    return i === -1 ? null : (meals[day.key]?.[i] ?? null);
  };
  const out: ConsecutiveRepeat[] = [];
  week.forEach((day, i) => {
    const next = week[(i + 1) % week.length];
    for (const dm of day.meals) {
      const here = at(day, dm.slot);
      if (here !== null && here === at(next, dm.slot)) {
        out.push({ day: day.key, next: next.key, slot: dm.slot, recipeId: here });
      }
    }
  });
  return out;
}
