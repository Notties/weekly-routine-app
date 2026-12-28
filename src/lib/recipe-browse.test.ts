import { describe, it, expect } from "bun:test";
import { recipes } from "@/data/recipes";
import { week } from "@/data/week";
import { recipeMacros } from "./nutrition";
import {
  searchRecipes,
  sortRecipes,
  recipeUsage,
  slotOptions,
} from "./recipe-browse";

describe("searchRecipes", () => {
  it("ค้นจากชื่อเมนู", () => {
    const found = searchRecipes(recipes, "โอ๊ต");
    expect(found.map((r) => r.id)).toContain("bf-oat");
  });

  it("ค้นจากชื่อวัตถุดิบ (พิมพ์ 'ไข่' เจอเมนูที่ใช้ไข่แม้ชื่อไม่มีคำว่าไข่)", () => {
    const found = searchRecipes(recipes, "ไข่");
    expect(found.map((r) => r.id)).toContain("dst-mugcake"); // เค้กถ้วยใช้ไข่
  });

  it("เว้นว่าง/ช่องว่างล้วน → คืนทั้งหมด", () => {
    expect(searchRecipes(recipes, "")).toHaveLength(recipes.length);
    expect(searchRecipes(recipes, "  ")).toHaveLength(recipes.length);
  });

  it("ไม่เจอ → ลิสต์ว่าง", () => {
    expect(searchRecipes(recipes, "พิซซ่า")).toHaveLength(0);
  });
});

describe("sortRecipes", () => {
  it("protein → โปรตีนมากไปน้อย", () => {
    const sorted = sortRecipes(recipes, "protein");
    const p = sorted.map((r) => recipeMacros(r).protein);
    expect([...p].sort((a, b) => b - a)).toEqual(p);
  });

  it("kcal → แคลอรี่น้อยไปมาก", () => {
    const sorted = sortRecipes(recipes, "kcal");
    const k = sorted.map((r) => recipeMacros(r).kcal);
    expect([...k].sort((a, b) => a - b)).toEqual(k);
  });

  it("default → ลำดับเดิม ไม่แก้ array ต้นทาง", () => {
    const before = recipes.map((r) => r.id);
    sortRecipes(recipes, "protein");
    expect(recipes.map((r) => r.id)).toEqual(before);
    expect(sortRecipes(recipes, "default").map((r) => r.id)).toEqual(before);
  });
});

describe("recipeUsage", () => {
  it("แผนหมุนเวียน: ln-chicken จ/พ/ศ · ln-pork อ/ส · ln-kaprao-chicken พฤ/อา · po-chicken จ/พ/ศ", () => {
    const usage = recipeUsage(week, {});
    expect(usage.get("ln-chicken")?.map((u) => u.day)).toEqual(["mon", "wed", "fri"]);
    expect(usage.get("ln-pork")?.map((u) => u.day)).toEqual(["tue", "sat"]);
    expect(usage.get("ln-kaprao-chicken")?.map((u) => u.day)).toEqual(["thu", "sun"]);
    expect(usage.get("po-chicken")?.map((u) => u.day)).toEqual([
      "mon",
      "wed",
      "fri",
    ]);
  });

  it("สลับเที่ยงพฤหัสเป็นหมู → กะเพราไก่เหลือวันอาทิตย์ และ ln-pork ขึ้น 3 วัน", () => {
    const usage = recipeUsage(week, { "thu:1": "ln-pork" });
    expect(usage.get("ln-kaprao-chicken")?.map((u) => u.day)).toEqual(["sun"]);
    expect(usage.get("ln-pork")?.map((u) => u.day)).toEqual(["tue", "thu", "sat"]);
  });
});

describe("slotOptions", () => {
  it("มื้อกลางวันมีให้เลือกครบ 7 วัน พร้อมเมนูปัจจุบัน (ไก่ 3 + หมู 2 + กะเพราไก่ 2)", () => {
    const opts = slotOptions(week, {}, "lunch");
    expect(opts).toHaveLength(7);
    expect(opts.filter((o) => o.currentRecipeId === "ln-chicken")).toHaveLength(3);
    expect(opts.filter((o) => o.currentRecipeId === "ln-pork")).toHaveLength(2);
    expect(opts.filter((o) => o.currentRecipeId === "ln-kaprao-chicken")).toHaveLength(2);
  });

  it("ของหวานไม่มีช่องในแผน → ว่าง", () => {
    expect(slotOptions(week, {}, "dessert")).toHaveLength(0);
  });
});

describe("recipes — ความครบของข้อมูลการ์ด", () => {
  it("ทุกเมนูมีอีโมจิ", () => {
    const missing = recipes.filter((r) => !r.emoji).map((r) => r.id);
    expect(missing).toEqual([]);
  });
  it("ข้าวผัดปลาดอรี่ (ไขมันราว 20 g) ไม่อ้างว่าทั้งจานไขมันต่ำ", () => {
    const r = recipes.find((x) => x.id === "ln-dory-fried-rice")!;
    expect(recipeMacros(r).fat).toBeGreaterThan(15);
    expect(r.benefit).not.toMatch(/(^|\s)ไขมันต่ำ/);
  });
});
