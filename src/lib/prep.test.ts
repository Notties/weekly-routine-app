import { describe, it, expect } from "bun:test";
import { week } from "@/data/week";
import { ingredientCatalog, pantryStaples } from "@/data/ingredients";
import { menuSets } from "@/data/menu-sets";
import { setSwaps } from "./menu-sets";
import {
  meatBags,
  weeklyIngredientGrams,
  groupByStorageZone,
  bagMoveNote,
  countableItems,
} from "./prep";
import {
  prepDayChecklist,
  dailyKitchenFlow,
  weighItems,
} from "@/data/prep-guide";

const RAW_FROZEN_MEAT = ["อกไก่", "หมูสันใน", "ปลาดอรี่", "ปลาซาบะ", "แซลมอน", "กุ้งปอกเปลือก", "หมึกกระดอง", "สะโพกไก่", "อกไก่บด", "หมูบด", "เนื้อวัวบด"];

describe("meatBags — ทุกชุดเมนู", () => {
  it("ถุงเนื้อมีแต่เนื้อ/ปลาดิบแช่แข็ง (ไม่มีถั่วแระ ฯลฯ)", () => {
    for (const set of menuSets) {
      for (const bag of meatBags(week, setSwaps(set, week))) {
        for (const it of bag.items) {
          expect({ set: set.id, name: it.name, ok: RAW_FROZEN_MEAT.includes(it.name) }).toEqual({ set: set.id, name: it.name, ok: true });
        }
      }
    }
  });
});

describe("meatBags — แบ่งเนื้อถุงรายวัน", () => {
  it("แผนหมุนเวียน: เวต 480 ไก่ · อ/ส หมู 200+ไก่ 200 · พฤ/อา ไก่บด 370 (โจ๊ก+กะเพรา) + ไก่ 165", () => {
    const bags = meatBags(week, {});
    const byDay = Object.fromEntries(bags.map((b) => [b.day, b]));
    for (const d of ["mon", "wed", "fri"] as const) {
      expect(byDay[d].items).toEqual([{ name: "อกไก่", grams: 480 }]);
    }
    for (const d of ["tue", "sat"] as const) {
      expect(byDay[d].items).toEqual([
        { name: "หมูสันใน", grams: 200 },
        { name: "อกไก่", grams: 200 },
      ]);
    }
    for (const d of ["thu", "sun"] as const) {
      expect(byDay[d].items).toEqual([
        { name: "อกไก่บด", grams: 370 },
        { name: "อกไก่", grams: 165 },
      ]);
    }
  });

  it("รวมทั้งสัปดาห์ = ไก่ 2,170 + ไก่บด 740 + หมู 400 = 3,310 g", () => {
    const total = meatBags(week, {}).reduce((s, b) => s + b.total, 0);
    expect(total).toBe(3310);
  });

  it("สลับเที่ยงเสาร์กลับเป็นไก่ → ถุงเสาร์รวมเป็นอกไก่ 400 ก้อนเดียว", () => {
    const bags = meatBags(week, { "sat:1": "ln-chicken" });
    const sat = bags.find((b) => b.day === "sat")!;
    expect(sat.items).toEqual([{ name: "อกไก่", grams: 400 }]);
  });

  it("สลับทั้งเที่ยง+เย็นเป็นเมนูไม่มีเนื้อ → ถุงว่าง", () => {
    const bags = meatBags(week, {
      "tue:1": "ln-omelet",
      "tue:3": "dn-eggveg",
    });
    const tue = bags.find((b) => b.day === "tue")!;
    expect(tue.total).toBe(0);
    expect(tue.items).toEqual([]);
  });
});

describe("bagMoveNote — เตือนย้ายถุงเนื้อพรุ่งนี้", () => {
  it("คืนอาทิตย์ → เตือนถุงจันทร์ 480 g", () => {
    const note = bagMoveNote(week, {}, "sun");
    expect(note).toContain("อกไก่ 480 g");
    expect(note).toContain("จันทร์");
  });

  it("คืนจันทร์ → เตือนถุงอังคาร หมู 200 + ไก่ 200", () => {
    const note = bagMoveNote(week, {}, "mon");
    expect(note).toContain("หมูสันใน 200 g");
    expect(note).toContain("อกไก่ 200 g");
  });

  it("พรุ่งนี้ไม่มีเนื้อเลย (สลับทั้งเที่ยง+เย็น) → null", () => {
    expect(
      bagMoveNote(week, { "tue:1": "ln-omelet", "tue:3": "dn-eggveg" }, "mon")
    ).toBeNull();
  });

  it("วันไม่รู้จัก → null", () => {
    expect(bagMoveNote(week, {}, "xxx" as never)).toBeNull();
  });
});

describe("weeklyIngredientGrams — กรัมรวมต่อสัปดาห์", () => {
  const totals = new Map(
    weeklyIngredientGrams(week, {}).map((t) => [t.name, t.grams])
  );

  it("ไก่ 2,170 · ไก่บด 740 · หมู 400 · ไข่ 300 · ข้าวสวยสุก 2,320 (เฟสคัต) · วอลนัท 75 · แอปเปิล 300", () => {
    expect(totals.get("อกไก่")).toBe(2170);
    expect(totals.get("อกไก่บด")).toBe(740);
    expect(totals.get("หมูสันใน")).toBe(400);
    expect(totals.get("ไข่ไก่")).toBe(300);
    expect(totals.get("ข้าวหอมมะลิ")).toBe(2320);
    expect(totals.get("วอลนัท")).toBe(75);
    expect(totals.get("แอปเปิล")).toBe(300);
  });

  it("เรียงจากมากไปน้อย", () => {
    const grams = weeklyIngredientGrams(week, {}).map((t) => t.grams);
    expect([...grams].sort((a, b) => b - a)).toEqual(grams);
  });
});

describe("storage — ข้อมูลการเก็บครบทุกรายการ", () => {
  it("ทุกรายการใน catalog + pantry มีโซน/โน้ต/อายุ", () => {
    for (const item of [...ingredientCatalog, ...pantryStaples]) {
      expect(["fridge", "freezer", "pantry"]).toContain(item.storage.zone);
      expect(item.storage.note.length).toBeGreaterThan(0);
      expect(item.storage.life.length).toBeGreaterThan(0);
    }
  });

  it("จัดกลุ่มตามโซนถูกต้อง (อกไก่→แช่แข็ง, ไข่→ตู้เย็น, ข้าวโอ๊ต→นอกตู้)", () => {
    const zones = groupByStorageZone(["อกไก่", "ไข่ไก่", "ข้าวโอ๊ต"]);
    expect(zones.freezer.map((i) => i.name)).toEqual(["อกไก่"]);
    expect(zones.fridge.map((i) => i.name)).toEqual(["ไข่ไก่"]);
    expect(zones.pantry.map((i) => i.name)).toEqual(["ข้าวโอ๊ต"]);
  });

  it("ชื่อที่ไม่รู้จักถูกข้าม ไม่พัง", () => {
    const zones = groupByStorageZone(["ไม่มีจริง"]);
    expect(zones.fridge).toEqual([]);
    expect(zones.freezer).toEqual([]);
    expect(zones.pantry).toEqual([]);
  });
});

describe("คู่มือแบ่งเก็บใช้ได้ทุกชุด", () => {
  it("countableItems มาจากวัตถุดิบที่ใช้จริงและมีหน่วยนับ", () => {
    const lines = countableItems(week, {});
    expect(lines).toContain("ไข่ไก่ = ฟอง (≈ 50 g)");
    expect(lines.some((l) => l.startsWith("อกไก่"))).toBe(false); // ไม่มีหน่วยนับ
    expect(lines.some((l) => l.startsWith("ขนมปังโฮลวีท"))).toBe(false); // แผนเริ่มต้นไม่ใช้
  });
  it("คู่มือแบ่งเก็บไม่อ้างวันหรือเมนูของแผนเริ่มต้น", () => {
    const text = [...prepDayChecklist, ...dailyKitchenFlow, ...weighItems].join("\n");
    expect(text).not.toMatch(/จันทร์|อังคาร|พุธ|พฤหัส|ศุกร์|เสาร์|อาทิตย์|โอ๊ต|อกไก่|เต้าหู้ไข่|แอปเปิล|กล้วย/);
  });
});
