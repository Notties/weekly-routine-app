import { addons as ADDON_LIST } from "@/data/addons";
import { MEAL_SLOT_LABEL } from "@/data/types";
import type { Day, DayKey, DayType, Macros, MealSlot, Profile, Recipe } from "@/data/types";
import { addonMacros, getAddon, type DayAddons } from "./addons";
import { EMPTY_MEAL, getRecipe, isEmptyMeal, recipesForSlot, resolveRecipeId, swapKey } from "./meals";
import {
  EGG_NAME,
  SET_RULES,
  minDayProtein,
  SHRIMP_NAME,
  SQUID_NAME,
  TUNA_NAME,
  WHEY_NAME,
} from "./menu-sets";
import { dailyTarget, macrosOf, recipeMacros } from "./nutrition";
import { MAX_WEEKLY_REPEATS } from "./variety";

// ───────────────────────────────────────────────────────────
// จัดเมนูเอง: เช็กแผนทั้งสัปดาห์ บอกว่าขาดหรือเกินอะไร และหาวิธีแก้
// (เปลี่ยนเมนูบางมื้อ หรือเติม/เอาของเติมออก) ที่ไม่ทำให้เกิดปัญหาใหม่
// ───────────────────────────────────────────────────────────

export const PLAN_RULES = {
  /** เมนูเดียวกันใช้ได้ไม่เกินกี่ครั้งต่อสัปดาห์ */
  maxRepeats: MAX_WEEKLY_REPEATS,
  /** มื้อหลักที่เป็นปลาอย่างน้อยกี่มื้อต่อสัปดาห์ */
  minFishMeals: 2,
  /** โปรตีนชนิดเดียวไม่ควรเกินสัดส่วนนี้ของมื้อหลัก */
  maxSourceShare: 0.5,
} as const;

/** มื้อหลักที่ใช้นับแหล่งโปรตีน */
export const MAIN_SLOTS: MealSlot[] = ["lunch", "dinner", "postworkout"];

export type ProteinSource =
  | "ไก่"
  | "หมู"
  | "เนื้อวัว"
  | "ปลา"
  | "กุ้งและหมึก"
  | "ไข่"
  | "นมและเวย์"
  | "เต้าหู้และถั่ว";

const SOURCE_BY_INGREDIENT: Record<string, ProteinSource> = {
  อกไก่: "ไก่",
  สะโพกไก่: "ไก่",
  อกไก่บด: "ไก่",
  หมูสันใน: "หมู",
  หมูบด: "หมู",
  เนื้อวัวบด: "เนื้อวัว",
  ปลาดอรี่: "ปลา",
  ปลาซาบะ: "ปลา",
  แซลมอน: "ปลา",
  ทูน่ากระป๋อง: "ปลา",
  กุ้งปอกเปลือก: "กุ้งและหมึก",
  หมึกกระดอง: "กุ้งและหมึก",
  ไข่ไก่: "ไข่",
  กรีกโยเกิร์ต: "นมและเวย์",
  นมจืด: "นมและเวย์",
  นมแคลเซียมสูง: "นมและเวย์",
  เวย์โปรตีน: "นมและเวย์",
  เต้าหู้ไข่: "เต้าหู้และถั่ว",
  เต้าหู้แข็ง: "เต้าหู้และถั่ว",
  ถั่วแระญี่ปุ่น: "เต้าหู้และถั่ว",
};

const sourceCache = new Map<string, ProteinSource | null>();

/** แหล่งโปรตีนหลักของเมนู = วัตถุดิบกลุ่มที่ให้โปรตีนมากที่สุด (ต่ำกว่า 10 g = ไม่นับ) */
export function recipeSource(recipe: Recipe): ProteinSource | null {
  if (sourceCache.has(recipe.id)) return sourceCache.get(recipe.id)!;
  const bySource = new Map<ProteinSource, number>();
  for (const ing of recipe.ingredients) {
    const src = SOURCE_BY_INGREDIENT[ing.name];
    if (src) bySource.set(src, (bySource.get(src) ?? 0) + macrosOf(ing.name, ing.grams).protein);
  }
  let best: ProteinSource | null = null;
  let bestP = 10;
  for (const [src, p] of bySource) {
    if (p >= bestP) {
      best = src;
      bestP = p;
    }
  }
  sourceCache.set(recipe.id, best);
  return best;
}

// ── แผนแบบตาราง: ids[วัน][มื้อ] + addons[วัน] ──

type Plan = { ids: string[][]; addons: string[][] };

export type Fix =
  | { kind: "swap"; day: DayKey; index: number; recipeId: string }
  | { kind: "addAddon"; day: DayKey; addonId: string }
  | { kind: "removeAddon"; day: DayKey; addonId: string };

export type FixView = Fix & {
  /** เช่น "เปลี่ยนมื้อเย็นเป็น อกไก่นึ่ง" หรือ "เติมไข่ต้ม 2 ฟอง" */
  label: string;
  /** มาโครของวันนั้นที่เปลี่ยนไป */
  delta: Macros;
};

export type Issue = {
  key: string;
  text: string;
  fixes: FixView[];
};

export type DayReport = {
  day: DayKey;
  label: string;
  type: DayType;
  total: Macros;
  target: Macros;
  kcalMin: number;
  kcalMax: number;
  minProtein: number;
  /** มื้อที่ยังไม่ได้เลือกเมนู (ยังว่าง) — มีแล้วจะยังไม่เช็กแคลอรี่กับโปรตีนของวัน */
  empty: number;
  issues: Issue[];
};

export type PlanReport = {
  days: DayReport[];
  weekIssues: Issue[];
  /** จำนวนมื้อหลักต่อแหล่งโปรตีน เรียงมากไปน้อย */
  sources: { source: ProteinSource; count: number }[];
  mainMeals: number;
  uniqueRecipes: number;
  issueCount: number;
};

type Ctx = {
  week: Day[];
  targets: Macros[];
  minProtein: number;
  /** หมวดมื้อที่เมนูมีน้อยเกินกว่าจะไม่ให้ซ้ำ (ไม่เช็กซ้ำเกิน 2 ครั้ง) */
  repeatExempt: Set<MealSlot>;
};

type Eval = {
  dayTotals: Macros[];
  problems: Map<string, number>;
  recipeCounts: Map<string, number>;
  sourceCounts: Map<ProteinSource, number>;
  fishMeals: number;
  mainMeals: number;
  grams: Map<string, number>;
  seafood: number;
  eggCap: number;
  /** จำนวนมื้อที่ยังว่างของแต่ละวัน */
  dayEmpty: number[];
  emptyBySlot: Map<MealSlot, number>;
};

const ZERO: Macros = { kcal: 0, protein: 0, carb: 0, fat: 0 };
const add = (a: Macros, b: Macros): Macros => ({
  kcal: a.kcal + b.kcal,
  protein: a.protein + b.protein,
  carb: a.carb + b.carb,
  fat: a.fat + b.fat,
});
const sub = (a: Macros, b: Macros): Macros => ({
  kcal: a.kcal - b.kcal,
  protein: a.protein - b.protein,
  carb: a.carb - b.carb,
  fat: a.fat - b.fat,
});

const macroCache = new Map<string, Macros>();
function macrosOfRecipe(id: string): Macros {
  let m = macroCache.get(id);
  if (!m) {
    const r = getRecipe(id);
    m = r ? recipeMacros(r) : ZERO;
    macroCache.set(id, m);
  }
  return m;
}
const addonMacroCache = new Map<string, Macros>();
function macrosOfAddon(id: string): Macros {
  let m = addonMacroCache.get(id);
  if (!m) {
    const a = getAddon(id);
    m = a ? addonMacros(a) : ZERO;
    addonMacroCache.set(id, m);
  }
  return m;
}

export function kcalRange(target: Macros): { min: number; max: number } {
  return {
    min: Math.round(target.kcal * (1 - SET_RULES.kcalTolerance)),
    max: Math.round(target.kcal * (1 + SET_RULES.kcalTolerance)),
  };
}

function buildPlan(week: Day[], swaps: Record<string, string>, addons: DayAddons): Plan {
  return {
    ids: week.map((d) => d.meals.map((dm, i) => resolveRecipeId(d.key, i, dm, swaps))),
    addons: week.map((d) => (addons[d.key] ?? []).filter((id) => getAddon(id))),
  };
}

function buildCtx(week: Day[], profile: Profile): Ctx {
  const occ = new Map<MealSlot, number>();
  for (const d of week) for (const m of d.meals) occ.set(m.slot, (occ.get(m.slot) ?? 0) + 1);
  const repeatExempt = new Set<MealSlot>();
  for (const [slot, n] of occ) {
    if (recipesForSlot(slot).length * PLAN_RULES.maxRepeats < n) repeatExempt.add(slot);
  }
  return {
    week,
    targets: week.map((d) => dailyTarget(profile, d.type)),
    minProtein: minDayProtein(profile),
    repeatExempt,
  };
}

function evaluate(plan: Plan, ctx: Ctx): Eval {
  const { week } = ctx;
  const problems = new Map<string, number>();
  const recipeCounts = new Map<string, number>();
  const sourceCounts = new Map<ProteinSource, number>();
  const grams = new Map<string, number>();
  let fishMeals = 0;
  let mainMeals = 0;
  const dayEmpty = week.map(() => 0);
  const emptyBySlot = new Map<MealSlot, number>();

  const addGrams = (items: { name: string; grams: number }[]) => {
    for (const it of items) grams.set(it.name, (grams.get(it.name) ?? 0) + it.grams);
  };

  const dayTotals = week.map((d, di) => {
    let total = ZERO;
    d.meals.forEach((dm, mi) => {
      const id = plan.ids[di][mi];
      if (isEmptyMeal(id)) {
        dayEmpty[di]++;
        emptyBySlot.set(dm.slot, (emptyBySlot.get(dm.slot) ?? 0) + 1);
        return;
      }
      total = add(total, macrosOfRecipe(id));
      const r = getRecipe(id);
      if (!r) return;
      addGrams(r.ingredients);
      if (!ctx.repeatExempt.has(dm.slot)) recipeCounts.set(id, (recipeCounts.get(id) ?? 0) + 1);
      if (MAIN_SLOTS.includes(dm.slot)) {
        mainMeals++;
        const src = recipeSource(r);
        if (src) sourceCounts.set(src, (sourceCounts.get(src) ?? 0) + 1);
        if (src === "ปลา") fishMeals++;
      }
    });
    for (const aid of plan.addons[di]) {
      total = add(total, macrosOfAddon(aid));
      const a = getAddon(aid);
      if (a) addGrams(a.ingredients);
    }

    const target = ctx.targets[di];
    const { min, max } = kcalRange(target);
    // วันที่ยังเลือกไม่ครบ ยังไม่เช็กแคลอรี่กับโปรตีน (ขึ้นว่า "ยังว่าง" แทน)
    if (dayEmpty[di] > 0) return total;
    if (total.protein < ctx.minProtein) problems.set(`protein:${d.key}`, ctx.minProtein - total.protein);
    if (total.kcal > max) problems.set(`kcalHigh:${d.key}`, total.kcal - max);
    if (total.kcal < min) problems.set(`kcalLow:${d.key}`, min - total.kcal);
    return total;
  });

  for (const [id, n] of recipeCounts) {
    if (n > PLAN_RULES.maxRepeats) problems.set(`repeat:${id}`, n - PLAN_RULES.maxRepeats);
  }

  // มื้อชนิดเดียวกันของสองวันติดกัน (รวม อา → จ)
  week.forEach((d, di) => {
    const ni = (di + 1) % week.length;
    const next = week[ni];
    d.meals.forEach((dm, mi) => {
      const nj = next.meals.findIndex((m) => m.slot === dm.slot);
      const id = plan.ids[di][mi];
      if (nj !== -1 && !isEmptyMeal(id) && id === plan.ids[ni][nj]) {
        problems.set(`consec:${d.key}:${dm.slot}`, 1);
      }
    });
  });

  const g = (name: string) => grams.get(name) ?? 0;
  const seafood = g(SHRIMP_NAME) + g(SQUID_NAME);
  const eggCap = seafood > 0 ? SET_RULES.eggGramsWithSeafood : SET_RULES.eggGrams;
  const caps: [string, number, number][] = [
    ["egg", g(EGG_NAME), eggCap],
    ["seafood", seafood, SET_RULES.seafoodGrams],
    ["tuna", g(TUNA_NAME), SET_RULES.tunaGrams],
    ["whey", g(WHEY_NAME), SET_RULES.wheyGrams],
  ];
  for (const [key, have, cap] of caps) if (have > cap) problems.set(`cap:${key}`, have - cap);

  for (const [slot, n] of emptyBySlot) problems.set(`empty:${slot}`, n);

  if (fishMeals < PLAN_RULES.minFishMeals) problems.set("fish", PLAN_RULES.minFishMeals - fishMeals);
  const maxPerSource = Math.floor(mainMeals * PLAN_RULES.maxSourceShare);
  for (const [src, n] of sourceCounts) {
    if (n > maxPerSource) problems.set(`source:${src}`, n - maxPerSource);
  }

  return {
    dayTotals,
    problems,
    recipeCounts,
    sourceCounts,
    fishMeals,
    mainMeals,
    grams,
    seafood,
    eggCap,
    dayEmpty,
    emptyBySlot,
  };
}

function applyFix(plan: Plan, ctx: Ctx, fix: Fix): Plan {
  const di = ctx.week.findIndex((d) => d.key === fix.day);
  const ids = plan.ids.map((row) => [...row]);
  const addons = plan.addons.map((row) => [...row]);
  if (fix.kind === "swap") ids[di][fix.index] = fix.recipeId;
  else if (fix.kind === "addAddon") addons[di].push(fix.addonId);
  else {
    const at = addons[di].indexOf(fix.addonId);
    if (at !== -1) addons[di].splice(at, 1);
  }
  return { ids, addons };
}

/** เลือกวิธีแก้ที่ดีที่สุดสำหรับปัญหา key: ต้องลดปัญหานั้น และไม่ทำให้ปัญหาอื่นเพิ่มหรือแย่ลง */
function bestFix(
  plan: Plan,
  ctx: Ctx,
  before: Eval,
  key: string,
  candidates: Fix[],
  /** ปัญหาที่ยอมให้เกิดใหม่ได้ (เช่น เติมมื้อว่างแล้ววันนั้นเริ่มถูกเช็กแคลอรี่) */
  ignore: (k: string) => boolean = () => false
): { fix: Fix; after: Eval } | null {
  const sev = before.problems.get(key) ?? 0;
  let best: { fix: Fix; after: Eval; score: number[] } | null = null;
  for (const fix of candidates) {
    const after = evaluate(applyFix(plan, ctx, fix), ctx);
    const left = after.problems.get(key) ?? 0;
    if (left >= sev) continue;
    let worse = false;
    for (const [k, v] of after.problems) {
      if (k !== key && !ignore(k) && v > (before.problems.get(k) ?? 0)) {
        worse = true;
        break;
      }
    }
    if (worse) continue;
    const di = ctx.week.findIndex((d) => d.key === fix.day);
    const score = [
      left,
      after.problems.size,
      Math.abs(after.dayTotals[di].kcal - ctx.targets[di].kcal),
    ];
    if (!best || lexLess(score, best.score)) best = { fix, after, score };
  }
  return best && { fix: best.fix, after: best.after };
}

function lexLess(a: number[], b: number[]): boolean {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] < b[i];
  }
  return false;
}

/** ทุกเมนูที่ใส่ช่องนี้แทนได้ (หมวดเดียวกัน ไม่ใช่เมนูเดิม) */
function swapCandidates(
  plan: Plan,
  ctx: Ctx,
  di: number,
  mi: number,
  keep: (r: Recipe) => boolean = () => true
): Fix[] {
  const d = ctx.week[di];
  const current = plan.ids[di][mi];
  return recipesForSlot(d.meals[mi].slot)
    .filter((r) => r.id !== current && keep(r))
    .map((r) => ({ kind: "swap" as const, day: d.key, index: mi, recipeId: r.id }));
}

function slotName(slot: MealSlot): string {
  const label = MEAL_SLOT_LABEL[slot];
  return slot === "preworkout" || slot === "postworkout" ? `มื้อ${label}` : label;
}

function describeFix(fix: Fix, ctx: Ctx, before: Eval, after: Eval, withDay: boolean): FixView {
  const di = ctx.week.findIndex((d) => d.key === fix.day);
  const d = ctx.week[di];
  const delta = sub(after.dayTotals[di], before.dayTotals[di]);
  let label: string;
  if (fix.kind === "swap") {
    const where = `${slotName(d.meals[fix.index].slot)}${withDay ? `วัน${d.label}` : ""}`;
    label = `เปลี่ยน${where}เป็น ${getRecipe(fix.recipeId)?.name ?? fix.recipeId}`;
  } else if (fix.kind === "addAddon") {
    label = `เติม${getAddon(fix.addonId)?.name ?? ""}${withDay ? ` วัน${d.label}` : ""}`;
  } else {
    label = `เอา${getAddon(fix.addonId)?.name ?? ""}ออก${withDay ? `จากวัน${d.label}` : ""}`;
  }
  return { ...fix, label, delta };
}

const CAP_TEXT: Record<string, (have: number, cap: number, e: Eval) => string> = {
  egg: (have, cap, e) =>
    `ไข่ ${Math.round(have / 50)} ฟอง เยอะไป (ไม่เกิน ${Math.round(cap / 50)} ฟอง/สัปดาห์` +
    (e.seafood > 0 ? " เพราะมีกุ้งหมึกด้วย)" : ")"),
  seafood: (have, cap) => `กุ้งหมึก ${have} g เยอะไป (ไม่เกิน ${cap} g/สัปดาห์)`,
  tuna: (have, cap) => `ทูน่า ${have} g เยอะไป (ไม่เกิน ${cap} g/สัปดาห์)`,
  whey: (have, cap) => `เวย์ ${have} g เยอะไป (ไม่เกิน ${cap} g/สัปดาห์)`,
};
const CAP_INGREDIENTS: Record<string, string[]> = {
  egg: [EGG_NAME],
  seafood: [SHRIMP_NAME, SQUID_NAME],
  tuna: [TUNA_NAME],
  whey: [WHEY_NAME],
};

function capOf(key: string, e: Eval): { have: number; cap: number } {
  const g = (n: string) => e.grams.get(n) ?? 0;
  switch (key) {
    case "egg":
      return { have: g(EGG_NAME), cap: e.eggCap };
    case "seafood":
      return { have: e.seafood, cap: SET_RULES.seafoodGrams };
    case "tuna":
      return { have: g(TUNA_NAME), cap: SET_RULES.tunaGrams };
    default:
      return { have: g(WHEY_NAME), cap: SET_RULES.wheyGrams };
  }
}

/**
 * รายงานแผนทั้งสัปดาห์: ปัญหารายวัน (โปรตีน แคลอรี่) + ปัญหาทั้งสัปดาห์
 * (เมนูซ้ำ ซ้ำวันติดกัน ของที่ไม่ควรเกิน ปลา แหล่งโปรตีน) พร้อมวิธีแก้ที่กดได้
 */
export function planReport(
  week: Day[],
  swaps: Record<string, string>,
  addons: DayAddons,
  profile: Profile
): PlanReport {
  const ctx = buildCtx(week, profile);
  const plan = buildPlan(week, swaps, addons);
  const before = evaluate(plan, ctx);
  const has = (key: string) => before.problems.has(key);

  const view = (
    key: string,
    cands: Fix[],
    withDay: boolean,
    ignore?: (k: string) => boolean
  ): FixView[] => {
    const best = bestFix(plan, ctx, before, key, cands, ignore);
    return best ? [describeFix(best.fix, ctx, before, best.after, withDay)] : [];
  };

  const allAddAddons = (dk: DayKey): Fix[] =>
    ADDON_LIST.map((a) => ({ kind: "addAddon" as const, day: dk, addonId: a.id }));
  const removeAddons = (di: number, dk: DayKey): Fix[] =>
    [...new Set(plan.addons[di])].map((id) => ({ kind: "removeAddon" as const, day: dk, addonId: id }));
  const daySwaps = (di: number): Fix[] =>
    ctx.week[di].meals.flatMap((_, mi) => swapCandidates(plan, ctx, di, mi));

  const days: DayReport[] = week.map((d, di) => {
    const total = before.dayTotals[di];
    const target = ctx.targets[di];
    const { min, max } = kcalRange(target);
    const issues: Issue[] = [];
    const k = (p: string) => `${p}:${d.key}`;

    if (has(k("protein"))) {
      const gap = before.problems.get(k("protein"))!;
      issues.push({
        key: k("protein"),
        text: `โปรตีนขาดอีก ${gap} g`,
        fixes: [...view(k("protein"), daySwaps(di), false), ...view(k("protein"), allAddAddons(d.key), false)],
      });
    }
    if (has(k("kcalHigh"))) {
      const over = before.problems.get(k("kcalHigh"))!;
      issues.push({
        key: k("kcalHigh"),
        text: `แคลอรี่เกินไป ${over} kcal`,
        fixes: [...view(k("kcalHigh"), daySwaps(di), false), ...view(k("kcalHigh"), removeAddons(di, d.key), false)],
      });
    }
    if (has(k("kcalLow"))) {
      const under = before.problems.get(k("kcalLow"))!;
      issues.push({
        key: k("kcalLow"),
        text: `แคลอรี่น้อยไป ${under} kcal`,
        fixes: [...view(k("kcalLow"), daySwaps(di), false), ...view(k("kcalLow"), allAddAddons(d.key), false)],
      });
    }
    return {
      day: d.key,
      label: d.label,
      type: d.type,
      total,
      target,
      kcalMin: min,
      kcalMax: max,
      minProtein: ctx.minProtein,
      empty: before.dayEmpty[di],
      issues,
    };
  });

  const weekIssues: Issue[] = [];
  const positions = (pred: (id: string, di: number, mi: number) => boolean) => {
    const out: [number, number][] = [];
    plan.ids.forEach((row, di) => row.forEach((id, mi) => pred(id, di, mi) && out.push([di, mi])));
    return out;
  };
  const dayList = (pos: [number, number][]) => pos.map(([di]) => week[di].label).join(" ");

  for (const [key, sev] of before.problems) {
    if (key.startsWith("empty:")) {
      const slot = key.slice("empty:".length) as MealSlot;
      const pos = positions((id, di, mi) => isEmptyMeal(id) && week[di].meals[mi].slot === slot);
      const dayKeys = new Set(pos.map(([di]) => week[di].key));
      const dayLevel = (k: string) =>
        /^(protein|kcalHigh|kcalLow):/.test(k) && dayKeys.has(k.split(":")[1] as DayKey);
      weekIssues.push({
        key,
        text: `${slotName(slot)}ยังว่าง ${sev} มื้อ (${dayList(pos)})`,
        fixes: view(key, pos.flatMap(([di, mi]) => swapCandidates(plan, ctx, di, mi)), true, dayLevel),
      });
    } else if (key.startsWith("repeat:")) {
      const id = key.slice("repeat:".length);
      const pos = positions((x) => x === id);
      weekIssues.push({
        key,
        text: `“${getRecipe(id)?.name}” ซ้ำ ${sev + PLAN_RULES.maxRepeats} มื้อ (${dayList(pos)})`,
        fixes: view(key, pos.flatMap(([di, mi]) => swapCandidates(plan, ctx, di, mi)), true),
      });
    } else if (key.startsWith("consec:")) {
      const [, dk, slot] = key.split(":");
      const di = week.findIndex((d) => d.key === dk);
      const ni = (di + 1) % week.length;
      const mi = week[di].meals.findIndex((m) => m.slot === slot);
      const nj = week[ni].meals.findIndex((m) => m.slot === slot);
      weekIssues.push({
        key,
        text: `${slotName(slot as MealSlot)}วัน${week[di].label}กับวัน${week[ni].label}ซ้ำกัน`,
        fixes: view(key, [...swapCandidates(plan, ctx, ni, nj), ...swapCandidates(plan, ctx, di, mi)], true),
      });
    } else if (key.startsWith("cap:")) {
      const cap = key.slice("cap:".length);
      const names = CAP_INGREDIENTS[cap];
      const { have, cap: limit } = capOf(cap, before);
      const pos = positions((id) => !!getRecipe(id)?.ingredients.some((i) => names.includes(i.name)));
      const free = (r: Recipe) => !r.ingredients.some((i) => names.includes(i.name));
      const addonRemovals = plan.addons.flatMap((row, di) =>
        [...new Set(row)]
          .filter((id) => getAddon(id)?.ingredients.some((i) => names.includes(i.name)))
          .map((id) => ({ kind: "removeAddon" as const, day: week[di].key, addonId: id }))
      );
      weekIssues.push({
        key,
        text: CAP_TEXT[cap](have, limit, before),
        fixes: view(key, [...pos.flatMap(([di, mi]) => swapCandidates(plan, ctx, di, mi, free)), ...addonRemovals], true),
      });
    } else if (key === "fish") {
      const pos = positions((_, di, mi) => MAIN_SLOTS.includes(week[di].meals[mi].slot));
      const fishy = (r: Recipe) => recipeSource(r) === "ปลา";
      weekIssues.push({
        key,
        text: `ปลายังน้อย (${before.fishMeals}/${PLAN_RULES.minFishMeals} มื้อ) ปลาดีต่อหัวใจนะ`,
        fixes: view(key, pos.flatMap(([di, mi]) => swapCandidates(plan, ctx, di, mi, fishy)), true),
      });
    } else if (key.startsWith("source:")) {
      const src = key.slice("source:".length) as ProteinSource;
      const pos = positions((id, di, mi) => {
        const r = getRecipe(id);
        return !!r && MAIN_SLOTS.includes(week[di].meals[mi].slot) && recipeSource(r) === src;
      });
      const other = (r: Recipe) => recipeSource(r) !== src;
      weekIssues.push({
        key,
        text: `${src}เยอะไป (${before.sourceCounts.get(src)}/${before.mainMeals} มื้อหลัก) ลองสลับเป็นอย่างอื่นบ้าง`,
        fixes: view(key, pos.flatMap(([di, mi]) => swapCandidates(plan, ctx, di, mi, other)), true),
      });
    }
  }

  const ORDER = ["empty", "cap", "fish", "source", "repeat", "consec"];
  const rank = (k: string) => ORDER.indexOf(k.split(":")[0]);
  weekIssues.sort((a, b) => rank(a.key) - rank(b.key));

  const sources = [...before.sourceCounts.entries()]
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);

  return {
    days,
    weekIssues,
    sources,
    mainMeals: before.mainMeals,
    uniqueRecipes: new Set(plan.ids.flat()).size,
    issueCount: before.problems.size,
  };
}

// ───────────────────────────────────────────────────────────
// ตะกร้าเมนู: เลือกเมนูจากคลัง แล้วแอปวางลงวันให้เอง
// ───────────────────────────────────────────────────────────

export type SlotSummary = {
  slot: MealSlot;
  /** จำนวนมื้อชนิดนี้ทั้งสัปดาห์ */
  capacity: number;
  /** มื้อที่เลือกเมนูแล้ว */
  filled: number;
  /** recipeId → ครั้งที่อยู่ในแผน */
  counts: Map<string, number>;
};

const SLOT_ORDER: MealSlot[] = [
  "breakfast", "lunch", "preworkout", "postworkout", "snack", "dinner", "dessert",
];

/** สรุปตะกร้าต่อชนิดมื้อ (เฉพาะชนิดที่มีในสัปดาห์) */
export function slotSummaries(week: Day[], swaps: Record<string, string>): SlotSummary[] {
  const map = new Map<MealSlot, SlotSummary>();
  for (const d of week) {
    d.meals.forEach((dm, i) => {
      let sum = map.get(dm.slot);
      if (!sum) {
        sum = { slot: dm.slot, capacity: 0, filled: 0, counts: new Map() };
        map.set(dm.slot, sum);
      }
      sum.capacity++;
      const id = resolveRecipeId(d.key, i, dm, swaps);
      if (isEmptyMeal(id)) return;
      sum.filled++;
      sum.counts.set(id, (sum.counts.get(id) ?? 0) + 1);
    });
  }
  return SLOT_ORDER.flatMap((slot) => {
    const sum = map.get(slot);
    return sum ? [sum] : [];
  });
}

export type MealPos = { day: DayKey; index: number };

/** จัดอันดับช่องว่างที่จะวางเมนู: ไม่สร้างปัญหาใหม่ → ปัญหารวมน้อย → แคลอรี่ของวันใกล้เป้า */
function rankPlacements(plan: Plan, ctx: Ctx, recipeId: string, pos: [number, number][]) {
  const before = evaluate(plan, ctx);
  return pos
    .map(([di, mi]) => {
      const fix: Fix = { kind: "swap", day: ctx.week[di].key, index: mi, recipeId };
      const after = evaluate(applyFix(plan, ctx, fix), ctx);
      let fresh = 0;
      for (const [k, v] of after.problems) if (v > (before.problems.get(k) ?? 0)) fresh++;
      const score = [
        fresh,
        after.problems.size,
        Math.abs(after.dayTotals[di].kcal - ctx.targets[di].kcal),
        di,
      ];
      return { di, mi, score };
    })
    .sort((a, b) => (lexLess(a.score, b.score) ? -1 : lexLess(b.score, a.score) ? 1 : 0));
}

/**
 * หาวันที่ดีที่สุดสำหรับเมนูที่เพิ่งเลือก (เฉพาะมื้อชนิดเดียวกันที่ยังว่าง)
 * คืน null เมื่อมื้อชนิดนี้เต็มแล้ว
 */
export function placeRecipe(
  week: Day[],
  swaps: Record<string, string>,
  addons: DayAddons,
  profile: Profile,
  recipeId: string
): MealPos | null {
  const recipe = getRecipe(recipeId);
  if (!recipe) return null;
  const ctx = buildCtx(week, profile);
  const plan = buildPlan(week, swaps, addons);
  const pos: [number, number][] = [];
  week.forEach((d, di) =>
    d.meals.forEach((dm, mi) => {
      if (dm.slot === recipe.slot && isEmptyMeal(plan.ids[di][mi])) pos.push([di, mi]);
    })
  );
  const best = rankPlacements(plan, ctx, recipeId, pos)[0];
  return best ? { day: week[best.di].key, index: best.mi } : null;
}

/** ช่องที่จะเอาเมนูนี้ออก 1 ที่: ช่องที่ซ้ำวันติดกันก่อน ไม่มีก็เอาวันท้ายสุด */
export function removalPos(
  week: Day[],
  swaps: Record<string, string>,
  recipeId: string
): MealPos | null {
  const pos: MealPos[] = [];
  week.forEach((d) =>
    d.meals.forEach((dm, i) => {
      if (resolveRecipeId(d.key, i, dm, swaps) === recipeId) pos.push({ day: d.key, index: i });
    })
  );
  if (pos.length === 0) return null;
  const at = (p: MealPos) => week.findIndex((d) => d.key === p.day);
  const consecutive = pos.find((p) =>
    pos.some((q) => {
      const gap = Math.abs(at(p) - at(q));
      return q !== p && (gap === 1 || gap === week.length - 1);
    })
  );
  return consecutive ?? pos[pos.length - 1];
}

/** swaps ที่ตัดคีย์ซึ่งตรงกับเมนูเริ่มต้นใน week.ts ออก */
function normalizeSwaps(week: Day[], swaps: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const d of week) {
    d.meals.forEach((dm, i) => {
      const k = swapKey(d.key, i);
      const v = swaps[k];
      if (v && v !== dm.recipeId) out[k] = v;
    });
  }
  return out;
}

/**
 * จัดวันใหม่ทั้งชนิดมื้อ: เก็บเมนูในตะกร้าไว้ครบ แต่กระจายลงวันใหม่
 * ให้ไม่ซ้ำวันติดกันและแคลอรี่กับโปรตีนแต่ละวันลงตัวที่สุด (วางเมนูโปรตีนสูงก่อน)
 */
export function rearrangeSlot(
  week: Day[],
  swaps: Record<string, string>,
  addons: DayAddons,
  profile: Profile,
  slot: MealSlot
): Record<string, string> {
  const ctx = buildCtx(week, profile);
  let plan = buildPlan(week, swaps, addons);
  const items: string[] = [];
  const pos: [number, number][] = [];
  week.forEach((d, di) =>
    d.meals.forEach((dm, mi) => {
      if (dm.slot !== slot) return;
      pos.push([di, mi]);
      const id = plan.ids[di][mi];
      if (!isEmptyMeal(id)) items.push(id);
    })
  );
  const ids = plan.ids.map((row) => [...row]);
  for (const [di, mi] of pos) ids[di][mi] = EMPTY_MEAL;
  plan = { ids, addons: plan.addons };
  items.sort((a, b) => macrosOfRecipe(b).protein - macrosOfRecipe(a).protein);
  for (const id of items) {
    const free = pos.filter(([di, mi]) => isEmptyMeal(plan.ids[di][mi]));
    const best = rankPlacements(plan, ctx, id, free)[0];
    if (!best) break;
    plan = applyFix(plan, ctx, { kind: "swap", day: week[best.di].key, index: best.mi, recipeId: id });
  }
  const next: Record<string, string> = { ...swaps };
  for (const [di, mi] of pos) next[swapKey(week[di].key, mi)] = plan.ids[di][mi];
  return normalizeSwaps(week, next);
}

// ── ตัวกรอง "ยังขาดอะไร" + ป้ายบนการ์ดเมนู ──

export type SmartFilter = {
  id: string;
  label: string;
  /** กดแล้วสลับไปมื้อชนิดนี้ (เช่น "มื้อเย็นยังว่าง 2") */
  slot?: MealSlot;
  match: (r: Recipe) => boolean;
};

export type RecipeHint = { text: string; tone: "good" | "warn" };

export type PickGuide = {
  filters: SmartFilter[];
  hints: (r: Recipe) => RecipeHint[];
};

/** ค่าที่ตำแหน่ง p (0–1) ของลิสต์ที่เรียงแล้ว */
function quantile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1) + 0.5))];
}

/**
 * สร้างตัวกรองจากสิ่งที่แผนยังขาด (ปลา โปรตีน แคลอรี่ มื้อที่ยังว่าง ของที่เกิน)
 * และป้ายบอกว่าเมนูไหนช่วยเติมหรือจะทำให้เกิน
 */
export function pickGuide(
  week: Day[],
  swaps: Record<string, string>,
  addons: DayAddons,
  profile: Profile
): PickGuide {
  const ctx = buildCtx(week, profile);
  const plan = buildPlan(week, swaps, addons);
  const e = evaluate(plan, ctx);
  const filters: SmartFilter[] = [];

  const stat = (slot: MealSlot, pick: (m: Macros) => number) =>
    recipesForSlot(slot).map((r) => pick(macrosOfRecipe(r.id))).sort((a, b) => a - b);
  const statCache = new Map<string, number[]>();
  const slotStat = (slot: MealSlot, field: "protein" | "kcal") => {
    const k = `${slot}:${field}`;
    if (!statCache.has(k)) statCache.set(k, stat(slot, (m) => m[field]));
    return statCache.get(k)!;
  };
  const highProtein = (r: Recipe) =>
    macrosOfRecipe(r.id).protein >= quantile(slotStat(r.slot, "protein"), 0.66);
  const lightKcal = (r: Recipe) => macrosOfRecipe(r.id).kcal <= quantile(slotStat(r.slot, "kcal"), 0.34);
  const heavyKcal = (r: Recipe) => macrosOfRecipe(r.id).kcal >= quantile(slotStat(r.slot, "kcal"), 0.66);
  const isMain = (r: Recipe) => MAIN_SLOTS.includes(r.slot);

  for (const [slot, n] of e.emptyBySlot) {
    filters.push({ id: `empty:${slot}`, label: `${slotName(slot)}ยังว่าง ${n}`, slot, match: (r) => r.slot === slot });
  }

  const fishGap = e.problems.get("fish");
  const fishy = (r: Recipe) => isMain(r) && recipeSource(r) === "ปลา";
  if (fishGap) filters.push({ id: "fish", label: `ปลา · ขาด ${fishGap}`, match: fishy });

  const lowDays = week.filter((d) => e.problems.has(`protein:${d.key}`)).map((d) => d.label);
  if (lowDays.length) {
    filters.push({ id: "protein", label: "โปรตีนสูง", match: highProtein });
  }
  const heavyDays = week.filter((d) => e.problems.has(`kcalHigh:${d.key}`)).length;
  if (heavyDays) filters.push({ id: "light", label: "แคลอรี่น้อย", match: lightKcal });
  const lightDays = week.filter((d) => e.problems.has(`kcalLow:${d.key}`)).length;
  if (lightDays) filters.push({ id: "heavy", label: "แคลอรี่สูง", match: heavyKcal });

  const overSource = [...e.sourceCounts.keys()].filter((src) => e.problems.has(`source:${src}`));
  for (const src of overSource) {
    filters.push({
      id: `not:${src}`,
      label: `ไม่ใช่${src}`,
      match: (r) => isMain(r) && !!recipeSource(r) && recipeSource(r) !== src,
    });
  }

  const g = (n: string) => e.grams.get(n) ?? 0;
  const gramsIn = (r: Recipe, names: string[]) =>
    r.ingredients.filter((i) => names.includes(i.name)).reduce((s2, i) => s2 + i.grams, 0);
  const caps: { key: string; names: string[]; have: number; cap: number; warn: string; free: string }[] = [
    { key: "egg", names: [EGG_NAME], have: g(EGG_NAME), cap: e.eggCap, warn: "ไข่จะเกิน", free: "ไม่มีไข่" },
    { key: "seafood", names: [SHRIMP_NAME, SQUID_NAME], have: e.seafood, cap: SET_RULES.seafoodGrams, warn: "กุ้งหมึกจะเกิน", free: "ไม่มีกุ้งหมึก" },
    { key: "tuna", names: [TUNA_NAME], have: g(TUNA_NAME), cap: SET_RULES.tunaGrams, warn: "ทูน่าจะเกิน", free: "ไม่มีทูน่า" },
    { key: "whey", names: [WHEY_NAME], have: g(WHEY_NAME), cap: SET_RULES.wheyGrams, warn: "เวย์จะเกิน", free: "ไม่มีเวย์" },
  ];
  for (const c of caps) {
    if (c.have > c.cap) {
      filters.push({ id: `free:${c.key}`, label: c.free, match: (r) => gramsIn(r, c.names) === 0 });
    }
  }
  // ใส่กุ้งหรือหมึกครั้งแรกจะลดเพดานไข่ลง
  const eggCapWithSeafood = SET_RULES.eggGramsWithSeafood;

  const hints = (r: Recipe): RecipeHint[] => {
    const out: RecipeHint[] = [];
    if (fishGap && fishy(r)) out.push({ text: "เติมปลาได้", tone: "good" });
    if (lowDays.length && highProtein(r)) out.push({ text: "โปรตีนสูง", tone: "good" });
    if (heavyDays && lightKcal(r)) out.push({ text: "แคลอรี่น้อย", tone: "good" });
    for (const src of overSource) {
      const rs = recipeSource(r);
      if (isMain(r) && rs && rs !== src) out.push({ text: `ไม่ใช่${src}`, tone: "good" });
    }
    for (const c of caps) {
      const extra = gramsIn(r, c.names);
      if (extra === 0) continue;
      if (c.have + extra > c.cap) out.push({ text: c.warn, tone: "warn" });
    }
    if (e.seafood === 0 && gramsIn(r, [SHRIMP_NAME, SQUID_NAME]) > 0 && g(EGG_NAME) > eggCapWithSeafood) {
      out.push({ text: "ไข่จะเกิน", tone: "warn" });
    }
    return out.filter((h, i) => out.findIndex((x) => x.text === h.text) === i);
  };

  return { filters, hints };
}

export type ReplaceOption = MealPos & {
  /** เมนูที่อยู่ในช่องนี้ตอนนี้ */
  currentId: string;
  /** ใส่แทนช่องนี้แล้วแผนดีที่สุด */
  best: boolean;
};

/**
 * มื้อชนิดนี้เต็มแล้ว: ทุกช่องที่ใส่เมนูนี้แทนได้ เรียงจากช่องที่ใส่แล้วแผนดีที่สุด
 * (ข้ามช่องที่เป็นเมนูนี้อยู่แล้ว)
 */
export function replaceOptions(
  week: Day[],
  swaps: Record<string, string>,
  addons: DayAddons,
  profile: Profile,
  recipeId: string
): ReplaceOption[] {
  const recipe = getRecipe(recipeId);
  if (!recipe) return [];
  const ctx = buildCtx(week, profile);
  const plan = buildPlan(week, swaps, addons);
  const pos: [number, number][] = [];
  week.forEach((d, di) =>
    d.meals.forEach((dm, mi) => {
      if (dm.slot === recipe.slot && plan.ids[di][mi] !== recipeId) pos.push([di, mi]);
    })
  );
  return rankPlacements(plan, ctx, recipeId, pos).map((p, i) => ({
    day: week[p.di].key,
    index: p.mi,
    currentId: plan.ids[p.di][p.mi],
    best: i === 0,
  }));
}
