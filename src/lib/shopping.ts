import type { ShopItem, ShopCategory, CatalogItem, Day } from "@/data/types";
import { ingredientCatalog, pantryStaples } from "@/data/ingredients";
import type { DayAddons } from "./addons";
import { weeklyIngredientGrams } from "./prep";
import { formatGrams } from "./format";

const emojiByName = new Map(
  [...ingredientCatalog, ...pantryStaples].map((c) => [c.name, c.emoji] as const)
);

/** ไอคอนของวัตถุดิบตามชื่อ — ไม่มีในคลังใช้ตะกร้า */
export function ingredientEmoji(name: string): string {
  return emojiByName.get(name) ?? "🛒";
}

export type ShoppingTotals = {
  /** ผลรวมราคาต่อหมวด */
  byCategory: Record<string, number>;
  /** ผลรวมราคาทั้งหมด */
  grandTotal: number;
  /** งบสัปดาห์ถัดไป = ของที่ต้องซื้อทุกสัปดาห์ (recurring=false) */
  weeklyTotal: number;
  /** ของซื้อครั้งเดียวใช้นาน (recurring=true) */
  oneTimeTotal: number;
  /** เฉลี่ยต่อวัน = งบสัปดาห์ / 7 */
  perDay: number;
};

/** คำนวณยอดรวมต่าง ๆ ของรายการซื้อของ */
export function shoppingTotals(items: ShopItem[]): ShoppingTotals {
  const byCategory: Record<string, number> = {};
  let grandTotal = 0;
  let weeklyTotal = 0;
  let oneTimeTotal = 0;

  for (const item of items) {
    byCategory[item.category] = (byCategory[item.category] ?? 0) + item.price;
    grandTotal += item.price;
    if (item.recurring) {
      oneTimeTotal += item.price;
    } else {
      weeklyTotal += item.price;
    }
  }

  return {
    byCategory,
    grandTotal,
    weeklyTotal,
    oneTimeTotal,
    perDay: weeklyTotal / 7,
  };
}

/** แยกรายการเป็น 2 กลุ่ม: รายสัปดาห์ vs ของใช้นาน */
export function splitRecurring(items: ShopItem[]): {
  weekly: ShopItem[];
  longLasting: ShopItem[];
} {
  return {
    weekly: items.filter((i) => !i.recurring),
    longLasting: items.filter((i) => i.recurring),
  };
}

/** คีย์เฉพาะของแต่ละรายการ (ใช้จำสถานะติ๊กใน localStorage) */
export function itemKey(item: ShopItem): string {
  return `${item.category}:${item.name}`;
}

/** จำนวนแพ็กที่ต้องซื้อ: ของใช้นาน = 1 แพ็กเสมอ · นอกนั้นปัดขึ้นตามกรัมที่ใช้ (อย่างน้อย 1) */
export function packsNeeded(
  grams: number,
  packGrams: number,
  recurring: boolean
): number {
  if (recurring) return 1;
  return Math.max(1, Math.ceil(grams / packGrams));
}

/**
 * สร้างรายการซื้อของจากกรัมที่ใช้ต่อวัตถุดิบ (map กับ catalog) คิดจำนวนแพ็กและราคาตามกรัมที่ใช้
 * + เติมของครัวพื้นฐาน (pantry) ที่ต้องมีเสมอ (ไม่มีเมนูใช้ = 1 แพ็ก)
 */
export function buildShoppingItems(
  used: ReadonlyMap<string, number>,
  catalog: CatalogItem[],
  pantry: CatalogItem[]
): ShopItem[] {
  const byName = new Map(catalog.map((c) => [c.name, c] as const));
  const items: ShopItem[] = [];
  const toItem = (c: CatalogItem, usedGrams: number): ShopItem => {
    const packs = packsNeeded(usedGrams, c.packGrams, c.recurring);
    return { ...c, packs, usedGrams, price: c.price * packs };
  };
  for (const [name, grams] of used) {
    const found = byName.get(name);
    if (found) items.push(toItem(found, grams));
  }
  const have = new Set(items.map((i) => i.name));
  for (const p of pantry) {
    if (!have.has(p.name)) items.push(toItem(p, 0));
  }
  return items;
}

/** รายการซื้อของที่คำนวณจากเมนูที่ใช้จริงในสัปดาห์ (ตามค่าเริ่มต้น + การสลับ + ของเติม) */
export function computeShoppingItems(
  week: Day[],
  swaps: Record<string, string>,
  addons: DayAddons = {}
): ShopItem[] {
  const used = new Map(
    weeklyIngredientGrams(week, swaps, addons).map((i) => [i.name, i.grams] as const)
  );
  return buildShoppingItems(used, ingredientCatalog, pantryStaples);
}

/** ข้อความจำนวนใต้ชื่อ เช่น "2 × ถุง 1 กก. · ใช้ 1.6 กก./สัปดาห์" */
export function shopQtyText(item: ShopItem): string {
  const packs = item.packs ?? 1;
  const base = packs > 1 ? `${packs} × ${item.qty}` : item.qty;
  return item.usedGrams
    ? `${base} · ใช้ ${formatGrams(item.usedGrams)}/สัปดาห์`
    : base;
}

/** จำนวนที่ติ๊กแล้วเฉพาะของที่อยู่ในรายการนี้ (ไม่นับคีย์ค้างจากชุดอื่น) */
export function countChecked(
  items: ShopItem[],
  checked: Record<string, boolean>
): number {
  return items.filter((i) => checked[itemKey(i)]).length;
}

export type { ShopCategory };
