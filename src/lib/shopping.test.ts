import { describe, it, expect } from "bun:test";
import {
  shoppingTotals,
  ingredientEmoji,
  packsNeeded,
  computeShoppingItems,
  shopQtyText,
  countChecked,
} from "./shopping";
import { week } from "@/data/week";
import { ingredientCatalog, pantryStaples } from "@/data/ingredients";
import type { ShopItem } from "@/data/types";

const items: ShopItem[] = [
  { name: "อกไก่", qty: "1กก", price: 100, category: "โปรตีน", recurring: false },
  { name: "ไข่", qty: "30ฟอง", price: 140, category: "โปรตีน", recurring: false },
  { name: "เวย์", qty: "1กระปุก", price: 900, category: "โปรตีน", recurring: true },
  { name: "ข้าวกล้อง", qty: "5กก", price: 250, category: "คาร์บ", recurring: true },
  { name: "ขนมปัง", qty: "1แถว", price: 60, category: "คาร์บ", recurring: false },
];

describe("shoppingTotals", () => {
  const t = shoppingTotals(items);

  it("รวมราคาแต่ละหมวด", () => {
    expect(t.byCategory["โปรตีน"]).toBe(1140);
    expect(t.byCategory["คาร์บ"]).toBe(310);
  });

  it("รวมราคาทั้งหมด", () => {
    expect(t.grandTotal).toBe(1450);
  });

  it("งบสัปดาห์ = ผลรวมของที่ recurring=false", () => {
    // 100 + 140 + 60 = 300
    expect(t.weeklyTotal).toBe(300);
  });

  it("ของใช้นาน = ผลรวมของที่ recurring=true", () => {
    // 900 + 250 = 1150
    expect(t.oneTimeTotal).toBe(1150);
  });

  it("เฉลี่ยต่อวัน = งบสัปดาห์ / 7", () => {
    expect(t.perDay).toBeCloseTo(300 / 7);
  });

  it("รับลิสต์ว่างได้โดยไม่พัง", () => {
    const z = shoppingTotals([]);
    expect(z.grandTotal).toBe(0);
    expect(z.perDay).toBe(0);
  });
});

describe("ไอคอนวัตถุดิบ", () => {
  it("วัตถุดิบทุกตัวในคลังมี emoji", () => {
    const missing = [...ingredientCatalog, ...pantryStaples]
      .filter((i) => !i.emoji)
      .map((i) => i.name);
    expect(missing).toEqual([]);
  });

  it("หา emoji ตามชื่อวัตถุดิบ", () => {
    expect(ingredientEmoji("ไข่ไก่")).toBe("🥚");
  });

  it("ชื่อที่ไม่มีในคลังใช้ไอคอนตะกร้า", () => {
    expect(ingredientEmoji("ของที่ไม่มีในคลัง")).toBe("🛒");
  });
});

describe("packsNeeded", () => {
  it("ของรายสัปดาห์ปัดขึ้นตามกรัมที่ใช้", () => {
    expect(packsNeeded(1200, 1000, false)).toBe(2);
    expect(packsNeeded(800, 1000, false)).toBe(1);
    expect(packsNeeded(3000, 3000, false)).toBe(1);
    expect(packsNeeded(3001, 3000, false)).toBe(2);
  });
  it("ของใช้นานนับ 1 แพ็กเสมอ", () => {
    expect(packsNeeded(5000, 1000, true)).toBe(1);
    expect(packsNeeded(0, 1000, true)).toBe(1);
  });
});

describe("computeShoppingItems — แผนเริ่มต้น", () => {
  const items = computeShoppingItems(week, {});
  const byName = new Map(items.map((i) => [i.name, i]));
  it("กรีกโยเกิร์ตใช้ 600 g → 1 แพ็ก ราคา 250", () => {
    expect(byName.get("กรีกโยเกิร์ต")).toMatchObject({ packs: 1, usedGrams: 600, price: 250 });
  });
  it("สลับให้กินโยเกิร์ตทุกวันพัก (1,200 g) → 2 แพ็ก ราคา 500", () => {
    const yogurtDays = computeShoppingItems(week, {
      "thu:0": "bf-yogurt-oat", "sun:0": "bf-yogurt-oat", "thu:2": "sn-yogurt", "sun:2": "sn-yogurt",
    });
    expect(yogurtDays.find((i) => i.name === "กรีกโยเกิร์ต")).toMatchObject({ packs: 2, usedGrams: 1200, price: 500 });
  });
  it("อัลมอนด์และกระเทียมสับเป็นของใช้นาน", () => {
    expect(byName.get("อัลมอนด์")?.recurring).toBe(true);
    expect(byName.get("กระเทียมสับ")?.recurring).toBe(true);
  });
  it("งบสัปดาห์ของแผนเริ่มต้น = 1,595", () => {
    expect(shoppingTotals(items).weeklyTotal).toBe(1595);
  });
});

it("qty ในคลังไม่มีจำนวนที่ใช้ของแผนเริ่มต้น", () => {
  const withUsage = [...ingredientCatalog, ...pantryStaples]
    .filter((c) => /สัปดาห์|ใช้ |มื้อ/.test(c.qty))
    .map((c) => c.name);
  expect(withUsage).toEqual([]);
});

describe("shopQtyText", () => {
  const base = { name: "x", price: 0, category: "โปรตีน", recurring: false } as const;
  it("หลายแพ็กมีตัวคูณและกรัมที่ใช้", () => {
    expect(shopQtyText({ ...base, qty: "ถุง 1 กก.", packs: 2, usedGrams: 1600 })).toBe("2 × ถุง 1 กก. · ใช้ 1.6 กก./สัปดาห์");
  });
  it("แพ็กเดียวไม่มีตัวคูณ", () => {
    expect(shopQtyText({ ...base, qty: "แผง 10 ฟอง", packs: 1, usedGrams: 300 })).toBe("แผง 10 ฟอง · ใช้ 300 g/สัปดาห์");
  });
  it("ไม่มีกรัมที่ใช้ ไม่ต่อท้าย", () => {
    expect(shopQtyText({ ...base, qty: "1 ถุง", packs: 1, usedGrams: 0 })).toBe("1 ถุง");
  });
});

it("countChecked นับเฉพาะติ๊กของที่อยู่ในรายการ", () => {
  const list = [{ name: "ไข่ไก่", qty: "", price: 0, category: "โปรตีน", recurring: false }] as ShopItem[];
  expect(countChecked(list, { "โปรตีน:ไข่ไก่": true, "โปรตีน:ของชุดเก่า": true })).toBe(1);
});
