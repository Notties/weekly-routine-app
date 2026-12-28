import { describe, it, expect } from "bun:test";
import { toMinutes, buildTimeline, currentEntryIndex, dayProgress, formatDuration, toHHMM } from "./timeline";
import type { ResolvedDay } from "@/data/types";

const weightDay: ResolvedDay = {
  key: "mon",
  label: "จันทร์",
  short: "จ",
  type: "weights",
  title: "Full Body A",
  workout: {
    time: { start: "19:00", end: "20:00" },
    warmup: ["x"],
    exercises: [
      { name: "Squat", muscle: "ขา", sets: 4, reps: "6-8", rest: "120 วิ" },
    ],
    cooldown: ["y"],
  },
  meals: [
    { time: "07:00", name: "เช้า", menu: "a", recipeId: "r1", slot: "breakfast", emoji: "🍽️", ingredients: [], steps: ["1"], tags: [], macros: { kcal: 0, protein: 0, carb: 0, fat: 0 }, benefit: "" },
    { time: "12:30", name: "กลางวัน", menu: "b", recipeId: "r2", slot: "lunch", emoji: "🍽️", ingredients: [], steps: ["1"], tags: [], macros: { kcal: 0, protein: 0, carb: 0, fat: 0 }, benefit: "" },
    {
      time: "20:30",
      name: "หลังเล่น",
      menu: "c",
      recipeId: "r3",
      slot: "postworkout",
      emoji: "🍽️", ingredients: [], steps: ["1"],
      tags: ["หลังเล่น = ซ่อมกล้าม"],
      macros: { kcal: 0, protein: 0, carb: 0, fat: 0 },
      benefit: "",
    },
  ],
  sleep: { bedtime: "23:00", wake: "06:30", hours: 7.5, note: "n" },
};

const restDay: ResolvedDay = {
  ...weightDay,
  type: "rest",
  title: "วันพัก",
  workout: undefined,
};

describe("toMinutes", () => {
  it("แปลง HH:MM เป็นจำนวนนาที", () => {
    expect(toMinutes("00:00")).toBe(0);
    expect(toMinutes("06:30")).toBe(390);
    expect(toMinutes("23:00")).toBe(1380);
  });
});

describe("buildTimeline", () => {
  it("entry แรกคือ 'ตื่น' และ entry สุดท้ายคือ 'เข้านอน'", () => {
    const t = buildTimeline(weightDay);
    expect(t[0].kind).toBe("wake");
    expect(t[t.length - 1].kind).toBe("bedtime");
  });

  it("entry มื้อมี mealIndex ตรงตำแหน่งใน day.meals", () => {
    const meals = buildTimeline(weightDay).filter((e) => e.kind === "meal");
    expect(meals).toHaveLength(weightDay.meals.length);
    for (const e of meals) {
      expect(e.mealIndex).toBeDefined();
      expect(weightDay.meals[e.mealIndex!]).toBe(e.meal!);
    }
  });

  it("ทุก entry เรียงตามเวลาจากน้อยไปมาก", () => {
    const t = buildTimeline(weightDay);
    const mins = t.map((e) => e.minutes);
    expect([...mins].sort((a, b) => a - b)).toEqual(mins);
  });

  it("วันเวตมีบล็อก workout และอยู่ก่อนมื้อหลังเล่น", () => {
    const t = buildTimeline(weightDay);
    const wi = t.findIndex((e) => e.kind === "workout");
    const mi = t.findIndex((e) => e.meal?.name === "หลังเล่น");
    expect(wi).toBeGreaterThan(-1);
    expect(mi).toBeGreaterThan(-1);
    expect(wi).toBeLessThan(mi);
  });

  it("บล็อก workout พกข้อมูล workout มาด้วย", () => {
    const t = buildTimeline(weightDay);
    const w = t.find((e) => e.kind === "workout");
    expect(w?.workout?.exercises.length).toBe(1);
  });

  it("วันพักไม่มีบล็อก workout", () => {
    const t = buildTimeline(restDay);
    expect(t.some((e) => e.kind === "workout")).toBe(false);
  });

  it("ส่ง prepNote → มีรายการเตรียมของ 45 นาทีก่อนนอน อยู่ก่อน winddown", () => {
    const t = buildTimeline(weightDay, "ย้ายถุงอกไก่ลงช่องแช่เย็น");
    const pi = t.findIndex((e) => e.kind === "prep");
    const wd = t.findIndex((e) => e.kind === "winddown");
    expect(pi).toBeGreaterThan(-1);
    expect(t[pi].time).toBe("22:15"); // นอน 23:00 − 45 นาที
    expect(t[pi].detail).toBe("ย้ายถุงอกไก่ลงช่องแช่เย็น");
    expect(pi).toBeLessThan(wd);
  });

  it("ไม่ส่ง prepNote (หรือ null) → ไม่มีรายการเตรียมของ", () => {
    expect(buildTimeline(weightDay).some((e) => e.kind === "prep")).toBe(false);
    expect(
      buildTimeline(weightDay, null).some((e) => e.kind === "prep")
    ).toBe(false);
  });

  it("มี winddown (ผ่อนคลายก่อนนอน) อยู่ก่อน bedtime", () => {
    const t = buildTimeline(weightDay);
    const wd = t.findIndex((e) => e.kind === "winddown");
    const bt = t.findIndex((e) => e.kind === "bedtime");
    expect(wd).toBeGreaterThan(-1);
    expect(wd).toBeLessThan(bt);
  });

  it("มื้ออาหารทุกมื้อปรากฏในไทม์ไลน์พร้อม steps", () => {
    const t = buildTimeline(weightDay);
    const meals = t.filter((e) => e.kind === "meal");
    expect(meals.length).toBe(3);
    expect(meals.every((m) => (m.meal?.steps.length ?? 0) > 0)).toBe(true);
  });
});

describe("currentEntryIndex", () => {
  const entries = buildTimeline(weightDay);

  it("ก่อนรายการแรก = -1", () => {
    expect(currentEntryIndex(entries, entries[0].minutes - 1)).toBe(-1);
  });

  it("ตรงเวลาพอดี = รายการนั้น", () => {
    expect(currentEntryIndex(entries, entries[1].minutes)).toBe(1);
  });

  it("ระหว่างสองรายการ = รายการก่อนหน้า", () => {
    expect(currentEntryIndex(entries, entries[1].minutes + 1)).toBe(1);
  });

  it("หลังรายการสุดท้าย = รายการสุดท้าย", () => {
    expect(currentEntryIndex(entries, 24 * 60 - 1)).toBe(entries.length - 1);
  });
});

describe("dayProgress / formatDuration", () => {
  const entries = [
    { time: "06:00", minutes: 360, kind: "wake" as const },
    { time: "12:00", minutes: 720, kind: "meal" as const },
    { time: "22:00", minutes: 1320, kind: "bedtime" as const },
  ];
  it("ก่อนตื่น = 0% และรายการถัดไปคือตื่น", () => {
    expect(dayProgress(entries, 300)).toEqual({ pct: 0, nextIndex: 0, minutesToNext: 60 });
  });
  it("กลางวัน: สัดส่วนและเวลาถึงรายการถัดไป", () => {
    const p = dayProgress(entries, 840);
    expect(p.pct).toBeCloseTo(0.5);
    expect(p.nextIndex).toBe(2);
    expect(p.minutesToNext).toBe(480);
  });
  it("หลังนอน = 100% ไม่มีรายการถัดไป", () => {
    expect(dayProgress(entries, 1400)).toEqual({ pct: 1, nextIndex: -1, minutesToNext: 0 });
  });
  it("formatDuration และ toHHMM", () => {
    expect(formatDuration(45)).toBe("45 นาที");
    expect(formatDuration(135)).toBe("2 ชม. 15 นาที");
    expect(formatDuration(120)).toBe("2 ชม.");
    expect(toHHMM(845)).toBe("14:05");
  });
});
