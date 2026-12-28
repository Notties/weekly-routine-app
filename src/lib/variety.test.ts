import { describe, it, expect } from "bun:test";
import { week } from "@/data";
import { fromPattern } from "@/data/menu-sets";
import type { DayKey } from "@/data/types";
import { resolveDay, swapKey } from "./meals";
import { sumMacros } from "./nutrition";
import {
  prevDay,
  nextDay,
  recipeAt,
  neighborRepeat,
  dayProteinWith,
  swapOptions,
  consecutiveRepeats,
  slotRepeat,
  type SwapOption,
} from "./variety";

// มื้อกลางวันอยู่ช่อง 1 ทุกวัน — ตั้ง swaps เองทุกเคส ไม่พึ่งค่าเริ่มต้นใน week.ts
const lunchKey = (d: DayKey) => swapKey(d, 1);

describe("วันก่อน/ถัดไป", () => {
  it("วนรอบสัปดาห์", () => {
    expect(prevDay(week, "mon").key).toBe("sun");
    expect(nextDay(week, "sun").key).toBe("mon");
    expect(nextDay(week, "wed").key).toBe("thu");
  });
});

describe("neighborRepeat", () => {
  it("เจอเมื่อวาน", () => {
    const swaps = { [lunchKey("tue")]: "ln-pork", [lunchKey("thu")]: "ln-chicken" };
    expect(neighborRepeat(week, swaps, "wed", "lunch", "ln-pork")).toBe("yesterday");
  });

  it("เจอพรุ่งนี้ รวมรอยต่อ อา → จ", () => {
    const swaps = { [lunchKey("sat")]: "ln-chicken", [lunchKey("mon")]: "ln-omelet" };
    expect(neighborRepeat(week, swaps, "sun", "lunch", "ln-omelet")).toBe("tomorrow");
  });

  it("ไม่ซ้ำ คืน null", () => {
    const swaps = { [lunchKey("tue")]: "ln-pork", [lunchKey("thu")]: "ln-pork" };
    expect(neighborRepeat(week, swaps, "wed", "lunch", "ln-chicken")).toBeNull();
  });

  it("slot ที่วันข้าง ๆ ไม่มี ไม่นับซ้ำ", () => {
    // ของว่างมีแค่วันพัก: ข้าง ๆ วันพฤหัสคือ พ/ศ ซึ่งเป็นวันเวต
    const snack = recipeAt(week, {}, "thu", "snack");
    expect(snack).not.toBeNull();
    expect(neighborRepeat(week, {}, "thu", "snack", snack!)).toBeNull();
    expect(recipeAt(week, {}, "fri", "snack")).toBeNull();
  });
});

describe("dayProteinWith", () => {
  it("เท่ากับโปรตีนของวันหลังสลับ", () => {
    const wed = week.find((d) => d.key === "wed")!;
    const expected = sumMacros(
      resolveDay(wed, { [lunchKey("wed")]: "ln-omelet" }).meals.map((m) => m.macros)
    ).protein;
    expect(dayProteinWith(week, {}, "wed", 1, "ln-omelet")).toBeCloseTo(expected);
  });
});

describe("swapOptions", () => {
  const swaps = { [lunchKey("tue")]: "ln-pork", [lunchKey("wed")]: "ln-chicken" };
  const opts = swapOptions(week, swaps, "wed", 1, 140);

  it("ไม่มีเมนูตอนนี้", () => {
    expect(opts.some((o) => o.recipe.id === "ln-chicken")).toBe(false);
    expect(opts.length).toBeGreaterThan(0);
  });

  it("เรียงกลุ่ม: ไม่ซ้ำและถึงเป้า → ไม่ถึงเป้า → ซ้ำวันติดกันหรือใช้ครบ 2 ครั้งแล้ว", () => {
    const rank = (o: SwapOption) =>
      o.repeat || o.weekCount >= 2 ? 2 : o.lowProtein ? 1 : 0;
    const ranks = opts.map(rank);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it("ติดป้ายเมนูที่ซ้ำเมื่อวาน", () => {
    expect(opts.find((o) => o.recipe.id === "ln-pork")?.repeat).toBe("yesterday");
  });
});

describe("consecutiveRepeats", () => {
  const meals = fromPattern(week, {
    weights: ["bf-oat", "ln-chicken", "pw-banana", "po-chicken"],
    rest: ["bf-yogurt-oat", "ln-chicken", "sn-yogurt", "dn-chicken"],
  });
  const r = consecutiveRepeats(meals, week);

  it("กลางวันเมนูเดียวทั้งสัปดาห์ = ซ้ำ 7 ครั้ง (รวม อา → จ)", () => {
    expect(r.filter((x) => x.slot === "lunch")).toHaveLength(7);
    expect(r.some((x) => x.slot === "lunch" && x.day === "sun" && x.next === "mon")).toBe(true);
  });

  it("มื้อเย็นซ้ำ ส → อา", () => {
    expect(r.some((x) => x.slot === "dinner" && x.day === "sat" && x.next === "sun")).toBe(true);
  });

  it("ก่อนเล่น จ พ ศ ไม่ใช่วันติดกัน", () => {
    expect(r.some((x) => x.slot === "preworkout")).toBe(false);
  });
});

describe("slotRepeat — เมนูตอนนี้ของช่องซ้ำวันข้าง ๆ ไหม (ป้ายในกล่องเมนูตอนนี้)", () => {
  it("ซ้ำเมื่อวาน", () => {
    const swaps = { [lunchKey("fri")]: "ln-omelet", [lunchKey("sat")]: "ln-omelet", [lunchKey("sun")]: "ln-pork" };
    expect(slotRepeat(week, swaps, "sat", 1)).toBe("yesterday");
  });
  it("ซ้ำพรุ่งนี้ (รวมอาทิตย์ → จันทร์)", () => {
    const swaps = { [lunchKey("sat")]: "ln-pork", [lunchKey("sun")]: "ln-omelet", [lunchKey("mon")]: "ln-omelet" };
    expect(slotRepeat(week, swaps, "sun", 1)).toBe("tomorrow");
  });
  it("ไม่ซ้ำ → null", () => {
    const swaps = { [lunchKey("fri")]: "ln-pork", [lunchKey("sat")]: "ln-omelet", [lunchKey("sun")]: "ln-chicken" };
    expect(slotRepeat(week, swaps, "sat", 1)).toBeNull();
  });
});
