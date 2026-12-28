import { describe, it, expect } from "bun:test";
import { week, profile } from "@/data";
import type { DayKey, MenuSet } from "@/data/types";
import { fromPattern, menuSets } from "@/data/menu-sets";
import { getRecipe } from "./meals";
import { weeklyIngredientGrams } from "./prep";
import { consecutiveRepeats } from "./variety";
import {
  checkSetRules,
  minDayProtein,
  SET_RULES,
  manualChanges,
  recipesNewToPlan,
  resolveSetId,
  setSummary,
  setSwaps,
  setTier,
} from "./menu-sets";

const starter = menuSets[0];
const withDay = (day: DayKey, ids: string[]): MenuSet => ({ ...starter, id: "t", meals: { ...starter.meals, [day]: ids } });

describe("menu-sets", () => {
  it("starter ไม่มี swaps", () => expect(setSwaps(starter, week)).toEqual({}));
  it("setSwaps เก็บเฉพาะช่องที่ต่าง", () => {
    expect(setSwaps(withDay("tue", ["bf-yogurt-oat", "ln-chicken", "sn-yogurt", "dn-chicken"]), week)).toEqual({ "tue:1": "ln-chicken" });
  });
  it("setSummary ของ starter", () => {
    const s = setSummary(starter, week);
    expect(s).toMatchObject({ weeklyCost: 1595, avgProtein: 157, avgKcal: 1779 });
    expect(s.recipes).toHaveLength(12);
    expect(s.recipes[0]).toEqual({ recipeId: "bf-oat", slot: "breakfast", count: 3, days: ["mon", "wed", "fri"] });
  });
  it("setTier", () => {
    expect(setTier(900, 1000)).toBe("save");
    expect(setTier(901, 1000)).toBeNull();
    expect(setTier(1150, 1000)).toBe("premium");
    expect(setTier(1149, 1000)).toBeNull();
  });
  it("manualChanges", () => {
    expect(manualChanges(starter, week, {})).toBe(0);
    expect(manualChanges(starter, week, { "mon:1": "ln-pork" })).toBe(1);
    expect(manualChanges(starter, week, { "mon:1": "ln-chicken" })).toBe(0);
  });
  it("recipesNewToPlan", () => {
    const s = withDay("tue", ["bf-yogurt-oat", "ln-omelet", "sn-yogurt", "dn-chicken"]);
    expect([...recipesNewToPlan(s, week, {})]).toEqual(["ln-omelet"]);
  });
  it("resolveSetId", () => {
    expect(resolveSetId(undefined)).toBe("starter");
    expect(resolveSetId("ไม่มีชุดนี้")).toBe("starter");
    expect(resolveSetId("starter")).toBe("starter");
  });
  it("fromPattern คืน array ใหม่ต่อวัน", () => {
    const pattern = { weights: ["a"], rest: ["b"] };
    const m = fromPattern(week, pattern);
    expect(m.mon).not.toBe(pattern.weights);
    expect(m.mon).not.toBe(m.wed);
    expect(m.tue).not.toBe(pattern.rest);
  });
  it("checkSetRules จับ slot ผิดและ id ที่ไม่มี", () => {
    expect(checkSetRules(withDay("mon", ["bf-oat", "dn-chicken", "pw-banana", "po-chicken"]), week, profile).join("\n")).toContain("slot");
    expect(checkSetRules(withDay("mon", ["bf-oat", "ln-ไม่มี", "pw-banana", "po-chicken"]), week, profile).join("\n")).toContain("ln-ไม่มี");
  });
  it("checkSetRules จับไข่เกิน", () => {
    const eggy = { ...starter, meals: fromPattern(week, {
      weights: ["bf-bread", "ln-chicken", "pw-banana", "po-chicken"],
      rest: ["bf-bread", "ln-chicken", "sn-yogurt", "dn-chicken"],
    }) };
    expect(checkSetRules(eggy, week, profile).join("\n")).toContain("ไข่ไก่");
  });

  it("checkSetRules จับจำนวนช่องผิดและวันที่หายไป", () => {
    const wrongLen = checkSetRules(withDay("mon", ["bf-oat", "ln-chicken", "pw-banana"]), week, profile).join("\n");
    expect(wrongLen).toContain("มี 3 ช่อง ต้องมี 4 ช่อง");
    const { tue: _tue, ...noTue } = starter.meals;
    const missing = checkSetRules({ ...starter, meals: noTue as Record<DayKey, string[]> }, week, profile).join("\n");
    expect(missing).toContain("ไม่มีรายการมื้อในชุด");
  });
  it("checkSetRules จับเมนูไม่ซ้ำเกิน 14", () => {
    const many = { ...starter, meals: {
      mon: ["bf-oat", "ln-chicken", "pw-banana", "po-chicken"],
      tue: ["bf-yogurt-oat", "ln-pork", "sn-yogurt", "dn-chicken"],
      wed: ["bf-bread", "ln-omelet", "pw-bread", "po-whey-rice"],
      thu: ["bf-whey", "ln-eggrice", "sn-milk-apple", "dn-eggtofu"],
      fri: ["bf-eggmilk", "ln-dory-garlic", "pw-banana", "po-dory-lime"],
      sat: ["bf-oat-whey", "ln-saba-grill", "sn-edamame", "dn-dory-congee"],
      sun: ["bf-chicken-congee", "ln-shrimp-garlic", "sn-yam-tuna", "dn-tomyum-shrimp"],
    } as Record<DayKey, string[]> };
    expect(checkSetRules(many, week, profile).join("\n")).toContain("เมนูไม่ซ้ำ");
  });
  it("checkSetRules จับ kcal นอกช่วงและโปรตีนต่ำกว่า 140 g", () => {
    const light = withDay("tue", ["bf-yogurt-oat", "ln-eggrice", "sn-boiled-egg", "dn-eggveg"]);
    const msg = checkSetRules(light, week, profile).filter((e) => e.startsWith("อังคาร")).join("\n");
    expect(msg).toContain("kcal อยู่นอกช่วง");
    expect(msg).toContain("ต่ำกว่า 140 g");
  });
  it("checkSetRules จับงบเกิน ฿2,300", () => {
    const pricey = { ...starter, meals: fromPattern(week, {
      weights: ["bf-oat", "ln-shrimp-garlic", "pw-banana", "po-salmon-teriyaki"],
      rest: ["bf-yogurt-oat", "ln-kaprao-beef", "sn-yogurt", "dn-hamburg-beef"],
    }, {
      tue: ["bf-yogurt-oat", "ln-shrimp-garlic", "sn-yogurt", "dn-squid-lime"],
      sat: ["bf-yogurt-oat", "ln-shrimp-garlic", "sn-yogurt", "dn-tomyum-shrimp"],
    }) };
    expect(setSummary(pricey, week).weeklyCost).toBeGreaterThan(2300);
    expect(checkSetRules(pricey, week, profile).join("\n")).toContain("งบซื้อของ");
  });
  it("checkSetRules จับเวย์เกิน 210 g", () => {
    const whey = { ...starter, meals: fromPattern(week, {
      weights: ["bf-whey", "ln-chicken", "pw-banana", "po-chicken"],
      rest: ["bf-whey", "ln-chicken", "sn-yogurt", "dn-chicken"],
    }) };
    expect(checkSetRules(whey, week, profile).join("\n")).toContain("เวย์โปรตีน");
  });

  // ข้อมูลชุดทั้งหมด — Task 6–9 เติม id ตามลำดับในตาราง spec
  const EXPECTED_SET_IDS = ["starter", "dory", "saba-salmon", "shrimp-squid", "japanese", "beef", "pork", "no-cook", "rice-cooker", "thai-spicy", "light-dinner", "western"];
  it("ชุดที่ทำแล้วครบและเรียงถูก", () => expect(menuSets.map((s) => s.id)).toEqual(EXPECTED_SET_IDS));

  it("dory ประหยัดกว่าชุดเริ่มต้น (tier save)", () => {
    const dory = menuSets.find((s) => s.id === "dory")!;
    expect(setTier(setSummary(dory, week).weeklyCost, setSummary(starter, week).weeklyCost)).toBe("save");
  });
  it("rice-cooker ถูกกว่าชุดเริ่มต้น และไม่ใช่ premium", () => {
    const set = menuSets.find((s) => s.id === "rice-cooker")!;
    const cost = setSummary(set, week).weeklyCost;
    const starterCost = setSummary(starter, week).weeklyCost;
    expect(cost).toBeLessThan(starterCost);
    expect(setTier(cost, starterCost)).not.toBe("premium");
  });
  it("thai-spicy ไม่เกินระดับปกติ (ไม่ใช่ premium)", () => {
    const set = menuSets.find((s) => s.id === "thai-spicy")!;
    expect(setTier(setSummary(set, week).weeklyCost, setSummary(starter, week).weeklyCost)).not.toBe("premium");
  });
  it("pork ประหยัดกว่าชุดเริ่มต้น (tier save)", () => {
    const set = menuSets.find((s) => s.id === "pork")!;
    expect(setTier(setSummary(set, week).weeklyCost, setSummary(starter, week).weeklyCost)).toBe("save");
  });
  it("japanese อยู่ระดับปกติ (ไม่ใช่ premium)", () => {
    const set = menuSets.find((s) => s.id === "japanese")!;
    expect(setTier(setSummary(set, week).weeklyCost, setSummary(starter, week).weeklyCost)).not.toBe("premium");
  });
  it("japanese และ beef ไม่เกินงบ ฿2,300", () => {
    for (const id of ["japanese", "beef"]) {
      const set = menuSets.find((s) => s.id === id)!;
      expect(setSummary(set, week).weeklyCost).toBeLessThanOrEqual(2300);
    }
  });
  it("ชุดเนื้อวัวไม่ใช้ไข่นอกจากโอ๊ตวันเวต (ไข่ ≤ 300 g)", () => {
    const set = menuSets.find((s) => s.id === "beef")!;
    const grams = new Map(weeklyIngredientGrams(week, setSwaps(set, week)).map((x) => [x.name, x.grams] as const));
    expect(grams.get("ไข่ไก่") ?? 0).toBeLessThanOrEqual(300);
  });
  it("rice-cooker ทุกมื้อหลักใช้หม้อหุงข้าวและไม่ใช้กระทะไฟฟ้า", () => {
    const set = menuSets.find((s) => s.id === "rice-cooker")!;
    const main = new Set(["lunch", "postworkout", "dinner"]);
    for (const id of new Set(Object.values(set.meals).flat())) {
      const r = getRecipe(id)!;
      if (!main.has(r.slot)) continue;
      expect(r.equipment).toContain("หม้อหุงข้าว");
      expect(r.equipment).not.toContain("กระทะไฟฟ้า");
    }
  });
  it("shrimp-squid ใช้ทั้งกุ้งและหมึก และไข่ไม่เกิน 150 g", () => {
    const set = menuSets.find((s) => s.id === "shrimp-squid")!;
    const grams = new Map(weeklyIngredientGrams(week, setSwaps(set, week)).map((x) => [x.name, x.grams] as const));
    expect(grams.get("กุ้งปอกเปลือก") ?? 0).toBeGreaterThan(0);
    expect(grams.get("หมึกกระดอง") ?? 0).toBeGreaterThan(0);
    expect(grams.get("ไข่ไก่") ?? 0).toBeLessThanOrEqual(150);
  });
  it("saba-salmon มีมื้อแซลมอนอย่างน้อย 2 มื้อ", () => {
    const set = menuSets.find((s) => s.id === "saba-salmon")!;
    const n = Object.values(set.meals).flat().filter((id) => id === "po-salmon-teriyaki").length;
    expect(n).toBeGreaterThanOrEqual(2);
  });
  it("checkSetRules จับกุ้ง + หมึกเกิน 1,000 g", () => {
    const shrimpy = { ...starter, id: "t", meals: fromPattern(week, {
      weights: ["bf-oat-whey", "ln-shrimp-garlic", "pw-banana", "po-chicken"],
      rest: ["bf-oat-whey", "ln-shrimp-garlic", "sn-yogurt", "dn-chicken"],
    }) };
    expect(checkSetRules(shrimpy, week, profile).join("\n")).toContain("กุ้ง + หมึก");
  });
  it("checkSetRules จับไข่เกิน 150 g เมื่อมีกุ้งหรือหมึก", () => {
    const mixed = { ...starter, id: "t", meals: fromPattern(week, {
      weights: ["bf-oat", "ln-shrimp-garlic", "pw-banana", "po-chicken"],
      rest: ["bf-oat-whey", "ln-chicken", "sn-yogurt", "dn-chicken"],
    }) };
    expect(checkSetRules(mixed, week, profile).join("\n")).toContain("ชุดที่มีกุ้งหรือหมึก");
  });
  it("no-cook ไม่มีเมนูไหนใช้กระทะไฟฟ้า", () => {
    const set = menuSets.find((s) => s.id === "no-cook")!;
    for (const id of new Set(Object.values(set.meals).flat())) {
      expect(getRecipe(id)!.equipment).not.toContain("กระทะไฟฟ้า");
    }
  });
  it("light-dinner มื้อเย็นวันพักไม่มีข้าวหอมมะลิ", () => {
    const set = menuSets.find((s) => s.id === "light-dinner")!;
    for (const day of week.filter((d) => d.type === "rest")) {
      const dinner = getRecipe(set.meals[day.key][3])!;
      expect(dinner.slot).toBe("dinner");
      const names = dinner.ingredients.map((i) => i.name);
      for (const starch of ["ข้าวหอมมะลิ", "มันฝรั่ง", "ขนมปังโฮลวีท", "เส้นพาสต้า", "ข้าวโอ๊ต"]) {
        expect(names).not.toContain(starch);
      }
    }
  });
  it("ทุกชุดมี highlights 2 อย่างที่ไม่ว่าง และไม่มี id ซ้ำ", () => {
    for (const set of menuSets) {
      expect(set.highlights).toHaveLength(2);
      for (const h of set.highlights) expect(h.trim()).not.toBe("");
    }
    const ids = menuSets.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  for (const id of ["no-cook", "light-dinner", "western"]) {
    it(`${id} อยู่ระดับปกติ (ไม่ใช่ premium)`, () => {
      const set = menuSets.find((s) => s.id === id)!;
      expect(setTier(setSummary(set, week).weeklyCost, setSummary(starter, week).weeklyCost)).not.toBe("premium");
    });
  }
  it("checkSetRules จับทูน่าเกิน 400 g", () => {
    const tuna = { ...starter, id: "t", meals: fromPattern(week, {
      weights: ["bf-oat", "ln-chicken", "pw-banana", "po-chicken"],
      rest: ["bf-yogurt-oat", "ln-chicken", "sn-yam-tuna", "dn-tuna-pasta"],
    }) };
    expect(checkSetRules(tuna, week, profile).join("\n")).toContain("ทูน่ากระป๋อง");
  });
  for (const set of menuSets) {
    it(`${set.id} ผ่านเกณฑ์ทุกข้อ`, () => expect(checkSetRules(set, week, profile)).toEqual([]));
  }

  /** เมนูประจำชุด (มาจาก highlights ที่ผู้ใช้อนุมัติ) — ต้องยังอยู่ในชุดอย่างน้อย 1 มื้อ */
  const SIGNATURE: Record<string, string[]> = {
    starter: ["ln-chicken", "ln-pork"],
    dory: ["po-dory-lime", "dn-dory-congee"],
    "saba-salmon": ["ln-saba-grill", "po-salmon-teriyaki"],
    "shrimp-squid": ["ln-shrimp-garlic", "dn-tomyum-shrimp"],
    japanese: ["ln-teriyaki-chicken", "dn-miso-tofu"],
    beef: ["ln-kaprao-beef", "dn-hamburg-beef"],
    pork: ["ln-steamed-pork", "dn-tofu-pork-soup"],
    "no-cook": ["sn-yam-tuna", "bf-tuna-sandwich"],
    "rice-cooker": ["ln-khao-man-gai", "bf-chicken-congee"],
    "thai-spicy": ["ln-larb-chicken", "dn-tomyum-dory"],
    "light-dinner": ["dn-chicken-salad", "dn-chicken-veg-soup"],
    western: ["ln-chicken-steak", "dn-tuna-pasta"],
  };
  it("SIGNATURE ครอบคลุมทุกชุด", () => {
    expect(Object.keys(SIGNATURE).sort()).toEqual(menuSets.map((s) => s.id).sort());
  });
  for (const set of menuSets) {
    it(`${set.id} ไม่มีเมนูซ้ำวันติดกัน และยังมีเมนูประจำชุด`, () => {
      expect(consecutiveRepeats(set.meals, week)).toEqual([]);
      const ids = Object.values(set.meals).flat();
      for (const sig of SIGNATURE[set.id]) expect(ids).toContain(sig);
    });
  }
  it("checkSetRules จับเมนูซ้ำวันติดกัน บอกวัน มื้อ และ id", () => {
    const sunLikeSat = withDay("sun", [...starter.meals.sat]);
    const msg = checkSetRules(sunLikeSat, week, profile).join("\n");
    expect(msg).toContain("เสาร์ → อาทิตย์: มื้อเช้าซ้ำกัน (bf-yogurt-oat)");
    expect(msg).toContain("เสาร์ → อาทิตย์: มื้อเย็นซ้ำกัน (dn-chicken)");
  });
});

describe("minDayProtein", () => {
  it("ใช้เกณฑ์ชุดเมนู แต่ไม่เกินเป้าโปรตีนของคนนั้น", () => {
    expect(minDayProtein({ ...profile, weightKg: 80 })).toBe(SET_RULES.minDayProtein);
    expect(minDayProtein({ ...profile, weightKg: 45 })).toBe(90);
  });
});
