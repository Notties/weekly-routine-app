import { describe, expect, it } from "bun:test";
import { profile, week } from "@/data";
import { addons } from "@/data/addons";
import { recipes } from "@/data/recipes";
import { addonMacros, sanitizeAddons } from "./addons";
import { computeShoppingItems } from "./shopping";
import { EMPTY_MEAL, resolveMeal, swapKey } from "./meals";
import { weeklyIngredientGrams } from "./prep";
import {
  kcalRange,
  pickGuide,
  placeRecipe,
  planReport,
  rearrangeSlot,
  recipeSource,
  removalPos,
  replaceOptions,
  slotSummaries,
  type FixView,
} from "./planner";
import { weekUseCount } from "./variety";
import { ingredientCatalog, pantryStaples } from "@/data/ingredients";

const known = new Set([...ingredientCatalog, ...pantryStaples].map((c) => c.name));

/** ใช้วิธีแก้กับ swaps/addons แบบเดียวกับที่หน้าจอทำ */
function apply(
  f: FixView,
  swaps: Record<string, string>,
  extra: Partial<Record<string, string[]>>
) {
  const s = { ...swaps };
  const a = { ...extra };
  if (f.kind === "swap") s[swapKey(f.day, f.index)] = f.recipeId;
  else if (f.kind === "addAddon") a[f.day] = [...(a[f.day] ?? []), f.addonId];
  else {
    const list = [...(a[f.day] ?? [])];
    list.splice(list.indexOf(f.addonId), 1);
    a[f.day] = list;
  }
  return { swaps: s, addons: a };
}

describe("ของเติม", () => {
  it("ทุกวัตถุดิบอยู่ในคลัง และไม่มีเนื้อที่ต้องแบ่งถุงแช่แข็ง", () => {
    for (const a of addons) {
      for (const i of a.ingredients) {
        expect(known.has(i.name)).toBe(true);
        expect(["อกไก่", "หมูสันใน", "สะโพกไก่", "อกไก่บด", "หมูบด", "เนื้อวัวบด"]).not.toContain(i.name);
      }
    }
  });
  it("id ไม่ซ้ำ และไข่ต้ม 2 ฟองให้โปรตีนประมาณ 13 g", () => {
    expect(new Set(addons.map((a) => a.id)).size).toBe(addons.length);
    expect(addonMacros(addons.find((a) => a.id === "ad-egg2")!).protein).toBe(13);
  });
  it("sanitizeAddons ทิ้ง id ที่ไม่รู้จักและค่าที่ไม่ใช่ลิสต์", () => {
    expect(sanitizeAddons({ mon: ["ad-egg2", "ไม่มี"], tue: "x", wed: [] })).toEqual({ mon: ["ad-egg2"] });
    expect(sanitizeAddons(null)).toEqual({});
  });
  it("ของเติมไปรวมในกรัมที่ใช้และรายการซื้อของ", () => {
    const base = weeklyIngredientGrams(week, {}).find((x) => x.name === "กรีกโยเกิร์ต")?.grams ?? 0;
    const withYogurt = weeklyIngredientGrams(week, {}, { mon: ["ad-yogurt"] }).find((x) => x.name === "กรีกโยเกิร์ต")!.grams;
    expect(withYogurt - base).toBe(150);
    const names = computeShoppingItems(week, {}, { tue: ["ad-edamame"] }).map((i) => i.name);
    expect(names).toContain("ถั่วแระญี่ปุ่น");
  });
});

describe("recipeSource", () => {
  it("เดาแหล่งโปรตีนหลักของเมนูได้", () => {
    const src = (id: string) => recipeSource(recipes.find((r) => r.id === id)!);
    expect(src("ln-chicken")).toBe("ไก่");
    expect(src("ln-saba-grill")).toBe("ปลา");
    expect(src("ln-pork")).toBe("หมู");
  });
});

describe("planReport", () => {
  const report = planReport(week, {}, {}, profile);

  it("แผนเริ่มต้น: เจอเมนูซ้ำ 3 ครั้ง ไม่มีปลา และไก่เยอะเกินครึ่ง", () => {
    const keys = report.weekIssues.map((i) => i.key);
    expect(keys.some((k) => k.startsWith("repeat:"))).toBe(true);
    expect(keys).toContain("fish");
    expect(keys).toContain("source:ไก่");
    expect(report.mainMeals).toBe(14);
  });

  it("ทุกวิธีแก้ทั้งสัปดาห์ลดปัญหานั้นจริงและไม่เพิ่มปัญหาใหม่", () => {
    const before = new Set([...report.weekIssues, ...report.days.flatMap((d) => d.issues)].map((i) => i.key));
    for (const issue of report.weekIssues) {
      for (const f of issue.fixes) {
        const next = apply(f, {}, {});
        const after = planReport(week, next.swaps, next.addons, profile);
        const afterKeys = [...after.weekIssues, ...after.days.flatMap((d) => d.issues)].map((i) => i.key);
        for (const k of afterKeys) expect(before.has(k)).toBe(true);
      }
    }
  });

  it("วันโปรตีนขาด: เสนอทั้งเปลี่ยนเมนูและเติมของ แล้วกดแล้วหายขาด", () => {
    // วันอังคารเปลี่ยนมื้อกลางวันเป็นเมนูโปรตีนต่ำ
    const swaps = { [swapKey("tue", 1)]: "ln-omelet" };
    const r = planReport(week, swaps, {}, profile);
    const tue = r.days.find((d) => d.day === "tue")!;
    const issue = tue.issues.find((i) => i.key === "protein:tue");
    expect(issue).toBeDefined();
    expect(issue!.fixes.map((f) => f.kind).sort()).toEqual(["addAddon", "swap"]);
    for (const f of issue!.fixes) {
      const next = apply(f, swaps, {});
      const after = planReport(week, next.swaps, next.addons, profile);
      expect(after.days.find((d) => d.day === "tue")!.issues.some((i) => i.key === "protein:tue")).toBe(false);
    }
  });

  it("แคลอรี่เกินเพราะของเติม: เสนอให้เอาของเติมออก", () => {
    const extra = { sat: ["ad-pbtoast", "ad-pbtoast", "ad-almond", "ad-almond"] };
    const r = planReport(week, {}, extra, profile);
    const sat = r.days.find((d) => d.day === "sat")!;
    expect(sat.total.kcal).toBeGreaterThan(sat.kcalMax);
    const issue = sat.issues.find((i) => i.key === "kcalHigh:sat")!;
    expect(issue.fixes.some((f) => f.kind === "removeAddon")).toBe(true);
  });

  it("ของเติมนับรวมในเกณฑ์ไข่ต่อสัปดาห์", () => {
    const extra = { tue: ["ad-egg2", "ad-egg2"], thu: ["ad-egg2", "ad-egg2"] };
    const r = planReport(week, {}, extra, profile);
    expect(r.weekIssues.some((i) => i.key === "cap:egg")).toBe(true);
  });

  it("kcalRange = เป้า ±8%", () => {
    expect(kcalRange({ kcal: 2000, protein: 0, carb: 0, fat: 0 })).toEqual({ min: 1840, max: 2160 });
  });
});

describe("weekUseCount", () => {
  it("นับทั้งสัปดาห์ และไม่นับช่องที่ยกเว้น", () => {
    const id = week[0].meals[1].recipeId;
    const all = weekUseCount(week, {}, id);
    expect(all).toBeGreaterThanOrEqual(1);
    expect(weekUseCount(week, {}, id, { day: "mon", index: 1 })).toBe(all - 1);
  });
});

describe("ตะกร้าเมนู", () => {
  // มื้อกลางวันอยู่ช่อง 1 ทุกวัน
  const lunchKeys = week.map((d) => swapKey(d.key, 1));
  const emptyLunch = Object.fromEntries(lunchKeys.map((k) => [k, EMPTY_MEAL]));

  it("มื้อว่างแสดงเป็น 'ยังไม่ได้เลือกเมนู' ไม่มีมาโคร และไม่อยู่ในรายการซื้อ", () => {
    const m = resolveMeal("mon", 1, week[0].meals[1], { [swapKey("mon", 1)]: EMPTY_MEAL });
    expect(m.menu).toBe("ยังไม่ได้เลือกเมนู");
    expect(m.macros.kcal).toBe(0);
    const grams = weeklyIngredientGrams(week, emptyLunch);
    const full = weeklyIngredientGrams(week, {});
    expect(grams.reduce((n, x) => n + x.grams, 0)).toBeLessThan(full.reduce((n, x) => n + x.grams, 0));
  });

  it("slotSummaries นับมื้อที่เลือกแล้วกับความจุ", () => {
    const lunch = slotSummaries(week, emptyLunch).find((s) => s.slot === "lunch")!;
    expect(lunch).toMatchObject({ capacity: 7, filled: 0 });
    const full = slotSummaries(week, {}).find((s) => s.slot === "lunch")!;
    expect(full.filled).toBe(7);
  });

  it("วันที่ยังว่างไม่เช็กแคลอรี่/โปรตีน แต่ขึ้นปัญหามื้อว่างพร้อมวิธีเติม", () => {
    const r = planReport(week, emptyLunch, {}, profile);
    expect(r.days.every((d) => d.empty === 1 && d.issues.length === 0)).toBe(true);
    const empty = r.weekIssues.find((i) => i.key === "empty:lunch")!;
    expect(empty.text).toContain("ยังว่าง 7 มื้อ");
    expect(empty.fixes.length).toBe(1);
    expect(r.weekIssues[0].key).toBe("empty:lunch");
  });

  it("placeRecipe วางในช่องว่างของมื้อชนิดเดียวกัน และไม่วางติดวันเดิม", () => {
    let swaps: Record<string, string> = { ...emptyLunch };
    const placed: string[] = [];
    for (let i = 0; i < 2; i++) {
      const pos = placeRecipe(week, swaps, {}, profile, "ln-saba-grill")!;
      expect(pos.index).toBe(1);
      swaps = { ...swaps, [swapKey(pos.day, pos.index)]: "ln-saba-grill" };
      placed.push(pos.day);
    }
    const at = (k: string) => week.findIndex((d) => d.key === k);
    const gap = Math.abs(at(placed[0]) - at(placed[1]));
    expect(gap === 1 || gap === 6).toBe(false);
  });

  it("placeRecipe คืน null เมื่อมื้อชนิดนั้นเต็ม", () => {
    expect(placeRecipe(week, {}, {}, profile, "ln-saba-grill")).toBeNull();
  });

  it("removalPos เลือกช่องที่ซ้ำวันติดกันก่อน", () => {
    const swaps = { [swapKey("tue", 1)]: "ln-pork", [swapKey("wed", 1)]: "ln-pork", [swapKey("sat", 1)]: "ln-pork" };
    const pos = removalPos(week, swaps, "ln-pork")!;
    expect(["tue", "wed"]).toContain(pos.day);
  });

  it("rearrangeSlot เก็บเมนูครบเท่าเดิม และแก้ซ้ำวันติดกัน", () => {
    const swaps = {
      ...emptyLunch,
      [swapKey("mon", 1)]: "ln-pork",
      [swapKey("tue", 1)]: "ln-pork",
      [swapKey("wed", 1)]: "ln-saba-grill",
      [swapKey("thu", 1)]: "ln-saba-grill",
    };
    const next = rearrangeSlot(week, swaps, {}, profile, "lunch");
    const lunch = slotSummaries(week, next).find((s) => s.slot === "lunch")!;
    expect(lunch.filled).toBe(4);
    expect(lunch.counts.get("ln-pork")).toBe(2);
    expect(lunch.counts.get("ln-saba-grill")).toBe(2);
    const r = planReport(week, next, {}, profile);
    expect(r.weekIssues.some((i) => i.key.startsWith("consec:") && i.key.endsWith(":lunch"))).toBe(false);
  });

  it("pickGuide: แผนเริ่มต้นมีตัวกรองปลาและไม่ใช่ไก่ และป้ายบอกเมนูปลา", () => {
    const g = pickGuide(week, {}, {}, profile);
    const ids = g.filters.map((f) => f.id);
    expect(ids).toContain("fish");
    expect(ids).toContain("not:ไก่");
    const saba = recipes.find((r) => r.id === "ln-saba-grill")!;
    expect(g.hints(saba).map((h) => h.text)).toContain("เติมปลาได้");
    expect(g.filters.find((f) => f.id === "fish")!.match(saba)).toBe(true);
  });

  it("pickGuide: มื้อว่างมีตัวกรองพาไปมื้อนั้น", () => {
    const g = pickGuide(week, emptyLunch, {}, profile);
    const f = g.filters.find((x) => x.id === "empty:lunch")!;
    expect(f.slot).toBe("lunch");
    expect(f.label).toContain("ยังว่าง 7");
  });

  it("replaceOptions: มื้อเต็มแล้วเสนอทุกวันที่ใส่แทนได้ มีอันแนะนำอันเดียว", () => {
    const opts = replaceOptions(week, {}, {}, profile, "ln-saba-grill");
    expect(opts.length).toBe(7);
    expect(opts.filter((o) => o.best).length).toBe(1);
    expect(opts[0].best).toBe(true);
    expect(opts.every((o) => o.index === 1)).toBe(true);
  });
});
