import { describe, it, expect } from "bun:test";
import { bmr, macrosOf, sumMacros, dailyTarget, recipeMacros } from "./nutrition";
import { profile } from "@/data/profile";
import { getRecipe, resolveDay } from "./meals";
import { week } from "@/data/week";
import type { Profile } from "@/data/types";

describe("macrosOf", () => {
  it("อกไก่ 200 g = 2 เท่าของต่อ 100 g", () => {
    expect(macrosOf("อกไก่", 200)).toEqual({ kcal: 240, protein: 46, carb: 0, fat: 5 });
  });

  it("หาเจอใน pantry ด้วย (น้ำมันรำข้าว 5 g)", () => {
    const m = macrosOf("น้ำมันรำข้าว", 5);
    expect(m.kcal).toBeCloseTo(44.2, 1);
    expect(m.fat).toBeCloseTo(5, 1);
  });

  it("ชื่อที่ไม่รู้จัก → ทุกค่าเป็น 0", () => {
    expect(macrosOf("ไม่มีจริง", 100)).toEqual({ kcal: 0, protein: 0, carb: 0, fat: 0 });
  });
});

describe("sumMacros", () => {
  it("รวมหลายมื้อ", () => {
    expect(
      sumMacros([
        { kcal: 100, protein: 10, carb: 5, fat: 2 },
        { kcal: 200, protein: 20, carb: 10, fat: 3 },
      ])
    ).toEqual({ kcal: 300, protein: 30, carb: 15, fat: 5 });
  });

  it("ลิสต์ว่าง = 0", () => {
    expect(sumMacros([])).toEqual({ kcal: 0, protein: 0, carb: 0, fat: 0 });
  });
});

describe("recipeMacros", () => {
  it("ln-chicken = 509/52/49/11 (เฟสคัต: ข้าว 140 g)", () => {
    const r = getRecipe("ln-chicken")!;
    expect(recipeMacros(r)).toEqual({ kcal: 509, protein: 52, carb: 49, fat: 11 });
  });

  it("po-whey-rice โปรตีนสูง (= 70 g)", () => {
    const r = getRecipe("po-whey-rice")!;
    expect(recipeMacros(r).protein).toBe(70);
  });
});

describe("dailyTarget (โปรไฟล์ตัวอย่าง: 66 กก. · ไขมัน 20% → Katch-McArdle BMR ~1,510)", () => {
  it("วันเล่นเวต", () => {
    expect(dailyTarget(profile, "weights")).toEqual({ kcal: 1900, protein: 132, carb: 224, fat: 53 });
  });
  it("วันคาร์ดิโอ", () => {
    expect(dailyTarget(profile, "cardio")).toEqual({ kcal: 1820, protein: 132, carb: 204, fat: 53 });
  });
  it("วันพัก", () => {
    expect(dailyTarget(profile, "rest")).toEqual({ kcal: 1600, protein: 132, carb: 149, fat: 53 });
  });
});

describe("dailyTarget ของคนอื่น ๆ", () => {
  const small: Profile = {
    ...profile, sex: "หญิง", age: 30, heightCm: 155, weightKg: 45, bodyFatPct: 0,
  };
  it("ไม่รู้ % ไขมัน (0) → Mifflin-St Jeor ตามเพศ", () => {
    expect(bmr(small)).toBeCloseTo(450 + 968.75 - 150 - 161, 2);
    expect(bmr({ ...small, sex: "ชาย" }) - bmr(small)).toBe(166);
  });
  it("คนตัวเล็ก: เป้าไม่ต่ำกว่า 1,200 kcal", () => {
    expect(dailyTarget(small, "rest").kcal).toBe(1200);
  });
  it("เป้าไม่ต่ำกว่า BMR และคาร์บไม่ติดลบ", () => {
    const big: Profile = { ...small, age: 70, heightCm: 150, weightKg: 140 };
    const t = dailyTarget(big, "rest");
    expect(t.kcal).toBeGreaterThanOrEqual(Math.floor(bmr(big) / 10) * 10);
    expect(t.carb).toBeGreaterThanOrEqual(0);
  });
});

describe("สมดุลทั้งสัปดาห์ — แต่ละวันใกล้เป้า", () => {
  for (const day of week) {
    it(`${day.label}: kcal อยู่ใน ±6% และโปรตีน ≥ 145 g`, () => {
      const rd = resolveDay(day, {});
      const total = sumMacros(rd.meals.map((m) => m.macros));
      const target = dailyTarget(profile, day.type);
      expect(total.kcal).toBeGreaterThanOrEqual(target.kcal * 0.94);
      expect(total.kcal).toBeLessThanOrEqual(target.kcal * 1.06);
      expect(total.protein).toBeGreaterThanOrEqual(145);
    });
  }
});
