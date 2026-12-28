import { describe, it, expect } from "bun:test";
import { recipes } from "@/data/recipes";
import { ingredientCatalog, pantryStaples } from "@/data/ingredients";

const NEW_INGREDIENTS = [
  "ปลาดอรี่", "ปลาซาบะ", "แซลมอน", "กุ้งปอกเปลือก", "หมึกกระดอง", "สะโพกไก่", "อกไก่บด", "หมูบด", "เนื้อวัวบด", "ทูน่ากระป๋อง", "เต้าหู้แข็ง", "ถั่วแระญี่ปุ่น",
  "เส้นพาสต้า", "มันฝรั่ง",
  "มะนาว", "ใบกะเพรา", "พริกขี้หนู", "ชุดต้มยำ", "ต้นหอม", "หอมใหญ่", "ขิง", "ผักสลัด", "มะเขือเทศ", "แตงกวา",
  "ซอสเทอริยากิ", "มิโสะ", "ข้าวคั่ว", "ซอสหอยนางรม", "ซอสมะเขือเทศ",
];
const FROZEN_PROTEIN = ["ปลาดอรี่", "ปลาซาบะ", "แซลมอน", "กุ้งปอกเปลือก", "หมึกกระดอง", "สะโพกไก่", "อกไก่บด", "หมูบด", "เนื้อวัวบด"];
const SEAFOOD_NAMES = ["ปลาดอรี่", "ปลาซาบะ", "แซลมอน", "กุ้งปอกเปลือก", "หมึกกระดอง", "ทูน่ากระป๋อง"];
const byName = new Map(ingredientCatalog.map((c) => [c.name, c]));

describe("วัตถุดิบใหม่จาก Makro", () => {
  it("มีครบ 29 ชื่อ", () => {
    expect(NEW_INGREDIENTS.length).toBe(29);
  });
  it.each(NEW_INGREDIENTS)("%s อยู่ในคลัง ราคาและขนาดแพ็กมากกว่า 0", (n) => {
    const c = byName.get(n);
    expect(c).toBeDefined();
    expect(c!.price).toBeGreaterThan(0);
    expect(c!.packGrams).toBeGreaterThan(0);
  });
  it.each(NEW_INGREDIENTS)("มาโครของ %s เข้ากับพลังงาน (Atwater)", (n) => {
    const m = byName.get(n)!.macrosPer100g;
    const atwater = 4 * m.protein + 4 * m.carb + 9 * m.fat;
    expect(Math.abs(m.kcal - atwater)).toBeLessThanOrEqual(Math.max(0.2 * m.kcal, 15));
  });
  it("ชื่อในคลังไม่ซ้ำ", () => {
    const names = [...ingredientCatalog, ...pantryStaples].map((c) => c.name);
    expect(new Set(names).size).toBe(names.length);
  });
  it.each(FROZEN_PROTEIN)("%s เป็นโปรตีนช่องแข็ง (ถุงเนื้อรายวันรวมให้)", (n) => {
    expect(byName.get(n)).toMatchObject({ category: "โปรตีน", storage: { zone: "freezer" } });
  });
  it("ทูน่ากระป๋องอยู่นอกตู้และนับเป็นกระป๋องได้", () => {
    expect(byName.get("ทูน่ากระป๋อง")).toMatchObject({ storage: { zone: "pantry" }, unit: { label: "กระป๋อง" } });
  });
});

describe("แท็กปลาและทะเล", () => {
  it("ทุกสูตรที่มีปลา กุ้ง หมึก หรือทูน่า มีแท็ก ปลาและทะเล", () => {
    for (const r of recipes) {
      if (r.ingredients.some((i) => SEAFOOD_NAMES.includes(i.name))) {
        expect({ id: r.id, tagged: (r.tags ?? []).includes("ปลาและทะเล") }).toEqual({ id: r.id, tagged: true });
      }
    }
  });
});
