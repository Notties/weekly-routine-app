import { menuSets } from "@/data/menu-sets";
import { MEAL_SLOT_LABEL } from "@/data/types";
import type { Day, DayKey, MealSlot, MenuSet, Profile, ShopItem } from "@/data/types";
import { getRecipe, resolveDay, resolveRecipeId, swapKey } from "./meals";
import { dailyTarget, sumMacros } from "./nutrition";
import { weeklyIngredientGrams } from "./prep";
import { computeShoppingItems, shoppingTotals } from "./shopping";
import { consecutiveRepeats } from "./variety";

export const STARTER_SET_ID = "starter";

/** เกณฑ์ที่ทุกชุดเมนูต้องผ่าน */
export const SET_RULES = {
  kcalTolerance: 0.08, minDayProtein: 140, minAvgProtein: 150,
  eggGrams: 300, eggGramsWithSeafood: 150, seafoodGrams: 1000,
  tunaGrams: 400, wheyGrams: 210, maxWeeklyCost: 2300, maxUniqueRecipes: 14,
} as const;

/** โปรตีนขั้นต่ำต่อวันของคนนี้ — เกณฑ์ของชุดเมนู แต่ไม่เกินเป้าของตัวเอง (คนตัวเล็กไม่ต้องกินถึง 140 g) */
export function minDayProtein(profile: Profile): number {
  return Math.min(SET_RULES.minDayProtein, dailyTarget(profile, "rest").protein);
}

/** ชื่อวัตถุดิบที่เกณฑ์อ้างถึง (ต้องตรงคลัง) */
export const EGG_NAME = "ไข่ไก่";
export const SHRIMP_NAME = "กุ้งปอกเปลือก";
export const SQUID_NAME = "หมึกกระดอง";
export const TUNA_NAME = "ทูน่ากระป๋อง";
export const WHEY_NAME = "เวย์โปรตีน";

const SLOT_ORDER: MealSlot[] = [
  "breakfast", "lunch", "preworkout", "snack", "postworkout", "dinner", "dessert",
];

export function getMenuSet(id: string): MenuSet | undefined {
  return menuSets.find((s) => s.id === id);
}

/** id ที่ไม่มีจริง → ชุดเริ่มต้น */
export function resolveSetId(id: string | null | undefined): string {
  return id && getMenuSet(id) ? id : STARTER_SET_ID;
}

/** แปลงชุดเป็น swaps — เก็บเฉพาะช่องที่ต่างจาก week */
export function setSwaps(set: MenuSet, week: Day[]): Record<string, string> {
  const swaps: Record<string, string> = {};
  for (const day of week) {
    day.meals.forEach((dm, i) => {
      const id = set.meals[day.key]?.[i];
      if (id && id !== dm.recipeId) swaps[swapKey(day.key, i)] = id;
    });
  }
  return swaps;
}

export type SetRecipeUse = { recipeId: string; slot: MealSlot; count: number; days: DayKey[] };
export type SetSummary = {
  weeklyCost: number;
  oneTimeCost: number;
  avgProtein: number;
  avgKcal: number;
  recipes: SetRecipeUse[];
};

export function setShoppingItems(set: MenuSet, week: Day[]): ShopItem[] {
  return computeShoppingItems(week, setSwaps(set, week));
}

export function setSummary(set: MenuSet, week: Day[]): SetSummary {
  const swaps = setSwaps(set, week);
  const totals = shoppingTotals(setShoppingItems(set, week));
  const days = week.map((d) => resolveDay(d, swaps));
  const dayMacros = days.map((d) => sumMacros(d.meals.map((m) => m.macros)));
  const avg = (pick: (m: (typeof dayMacros)[number]) => number) =>
    Math.round(dayMacros.reduce((s, m) => s + pick(m), 0) / (dayMacros.length || 1));

  const uses = new Map<string, SetRecipeUse>();
  for (const day of days) {
    for (const meal of day.meals) {
      const use = uses.get(meal.recipeId);
      if (use) {
        use.count += 1;
        if (!use.days.includes(day.key)) use.days.push(day.key);
      } else {
        uses.set(meal.recipeId, {
          recipeId: meal.recipeId, slot: meal.slot, count: 1, days: [day.key],
        });
      }
    }
  }
  // Map เก็บตามลำดับที่เจอครั้งแรก และ sort เสถียร → ใน slot เดียวกันเรียงตามวันแรกที่ใช้
  const recipes = [...uses.values()].sort(
    (a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot)
  );

  return {
    weeklyCost: totals.weeklyTotal,
    oneTimeCost: totals.oneTimeTotal,
    avgProtein: avg((m) => m.protein),
    avgKcal: avg((m) => m.kcal),
    recipes,
  };
}

export type SetTier = "save" | "premium" | null;

/** ระดับงบเทียบชุดเริ่มต้น (เทียบด้วยจำนวนเต็มกันทศนิยมเพี้ยน) */
export function setTier(cost: number, starterCost: number): SetTier {
  if (cost * 100 <= starterCost * 90) return "save";
  if (cost * 100 >= starterCost * 115) return "premium";
  return null;
}

/** จำนวนช่องที่แผนปัจจุบัน (ตาม swaps) ต่างจากชุดนี้ = ช่องที่ผู้ใช้แก้เอง */
export function manualChanges(
  set: MenuSet,
  week: Day[],
  swaps: Record<string, string>
): number {
  let n = 0;
  for (const day of week) {
    day.meals.forEach((dm, i) => {
      const expected = set.meals[day.key]?.[i] ?? dm.recipeId;
      if (resolveRecipeId(day.key, i, dm, swaps) !== expected) n += 1;
    });
  }
  return n;
}

/** เมนูในชุดที่ยังไม่อยู่ในแผนปัจจุบัน */
export function recipesNewToPlan(
  set: MenuSet,
  week: Day[],
  swaps: Record<string, string>
): Set<string> {
  const current = new Set<string>();
  for (const day of week) {
    day.meals.forEach((dm, i) => current.add(resolveRecipeId(day.key, i, dm, swaps)));
  }
  const fresh = new Set<string>();
  for (const day of week) {
    for (const id of set.meals[day.key] ?? []) if (!current.has(id)) fresh.add(id);
  }
  return fresh;
}

/** ตรวจชุดตามเกณฑ์ — คืนข้อความไทยหนึ่งบรรทัดต่อการผิดหนึ่งข้อ (ว่าง = ผ่าน) */
export function checkSetRules(set: MenuSet, week: Day[], profile: Profile): string[] {
  const errors: string[] = [];

  // 1) จำนวนช่องตรงกับ week
  for (const day of week) {
    const ids = set.meals[day.key];
    if (!ids) errors.push(`${day.label}: ไม่มีรายการมื้อในชุด`);
    else if (ids.length !== day.meals.length) {
      errors.push(`${day.label}: มี ${ids.length} ช่อง ต้องมี ${day.meals.length} ช่อง`);
    }
  }

  // 2) recipeId มีจริง + slot ตรงช่อง
  for (const day of week) {
    day.meals.forEach((dm, i) => {
      const id = set.meals[day.key]?.[i];
      if (id === undefined) return;
      const recipe = getRecipe(id);
      if (!recipe) errors.push(`${day.label} ช่อง ${i + 1}: ไม่พบเมนู ${id}`);
      else if (recipe.slot !== dm.slot) {
        errors.push(
          `${day.label} ช่อง ${i + 1}: ${id} เป็น slot ${recipe.slot} แต่ช่องนี้ต้องเป็น slot ${dm.slot}`
        );
      }
    });
  }

  // 3) เมนูไม่ซ้ำ
  const unique = new Set(Object.values(set.meals).flat()).size;
  if (unique > SET_RULES.maxUniqueRecipes) {
    errors.push(`เมนูไม่ซ้ำ ${unique} เมนู เกิน ${SET_RULES.maxUniqueRecipes}`);
  }

  // 4) kcal/โปรตีนรายวัน และโปรตีนเฉลี่ย
  const swaps = setSwaps(set, week);
  let proteinSum = 0;
  for (const day of week) {
    const m = sumMacros(resolveDay(day, swaps).meals.map((x) => x.macros));
    const target = dailyTarget(profile, day.type).kcal;
    const lo = target * (1 - SET_RULES.kcalTolerance);
    const hi = target * (1 + SET_RULES.kcalTolerance);
    if (m.kcal < lo || m.kcal > hi) {
      errors.push(
        `${day.label}: ${Math.round(m.kcal)} kcal อยู่นอกช่วง ${Math.round(lo)}–${Math.round(hi)} (เป้า ${target})`
      );
    }
    if (m.protein < SET_RULES.minDayProtein) {
      errors.push(`${day.label}: โปรตีน ${Math.round(m.protein)} g ต่ำกว่า ${SET_RULES.minDayProtein} g`);
    }
    proteinSum += m.protein;
  }
  const avgProtein = proteinSum / (week.length || 1);
  if (avgProtein < SET_RULES.minAvgProtein) {
    errors.push(`โปรตีนเฉลี่ย ${avgProtein.toFixed(1)} g/วัน ต่ำกว่า ${SET_RULES.minAvgProtein} g`);
  }

  // 5) วัตถุดิบจำกัดปริมาณ
  const grams = new Map(weeklyIngredientGrams(week, swaps).map((x) => [x.name, x.grams] as const));
  const g = (name: string) => grams.get(name) ?? 0;
  const seafood = g(SHRIMP_NAME) + g(SQUID_NAME);
  const eggCap = seafood > 0 ? SET_RULES.eggGramsWithSeafood : SET_RULES.eggGrams;
  if (g(EGG_NAME) > eggCap) {
    errors.push(
      `ไข่ไก่ ${g(EGG_NAME)} g/สัปดาห์ เกิน ${eggCap} g${seafood > 0 ? " (ชุดที่มีกุ้งหรือหมึก)" : ""}`
    );
  }
  if (seafood > SET_RULES.seafoodGrams) {
    errors.push(`กุ้ง + หมึก ${seafood} g/สัปดาห์ เกิน ${SET_RULES.seafoodGrams} g`);
  }
  if (g(TUNA_NAME) > SET_RULES.tunaGrams) {
    errors.push(`ทูน่ากระป๋อง ${g(TUNA_NAME)} g/สัปดาห์ เกิน ${SET_RULES.tunaGrams} g`);
  }
  if (g(WHEY_NAME) > SET_RULES.wheyGrams) {
    errors.push(`เวย์โปรตีน ${g(WHEY_NAME)} g/สัปดาห์ เกิน ${SET_RULES.wheyGrams} g`);
  }

  // 6) งบ
  const cost = setSummary(set, week).weeklyCost;
  if (cost > SET_RULES.maxWeeklyCost) {
    errors.push(`งบซื้อของ ฿${cost} เกิน ฿${SET_RULES.maxWeeklyCost}`);
  }

  // 7) ห้ามเมนูเดิมในมื้อเดียวกันของสองวันติดกัน (รวมอาทิตย์ → จันทร์)
  const dayLabel = (key: DayKey) => week.find((d) => d.key === key)?.label ?? key;
  for (const r of consecutiveRepeats(set.meals, week)) {
    errors.push(`${dayLabel(r.day)} → ${dayLabel(r.next)}: ${MEAL_SLOT_LABEL[r.slot]}ซ้ำกัน (${r.recipeId})`);
  }

  return errors;
}
