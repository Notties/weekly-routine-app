import { addons } from "@/data/addons";
import type { Addon } from "@/data/addons";
import type { DayKey, Macros } from "@/data/types";
import { macrosOf, sumMacros } from "./nutrition";

/** ของเติมของแต่ละวัน (id ซ้ำได้ = เติม 2 ที่) — วันที่ไม่มีคีย์ = ไม่มีของเติม */
export type DayAddons = Partial<Record<DayKey, string[]>>;

const addonById = new Map(addons.map((a) => [a.id, a] as const));

export function getAddon(id: string): Addon | undefined {
  return addonById.get(id);
}

/** มาโครของของเติม (ปัดเป็นจำนวนเต็ม) */
export function addonMacros(addon: Addon): Macros {
  const t = sumMacros(addon.ingredients.map((i) => macrosOf(i.name, i.grams)));
  return {
    kcal: Math.round(t.kcal),
    protein: Math.round(t.protein),
    carb: Math.round(t.carb),
    fat: Math.round(t.fat),
  };
}

/** ของเติมที่ใช้ได้จริงของวัน (ข้าม id ที่ไม่มีในคลัง) */
export function dayAddons(all: DayAddons, day: DayKey): Addon[] {
  return (all[day] ?? []).flatMap((id) => {
    const a = addonById.get(id);
    return a ? [a] : [];
  });
}

/** ล้างค่าที่อ่านมาจาก localStorage ให้เหลือเฉพาะ id ที่รู้จัก */
export function sanitizeAddons(raw: unknown): DayAddons {
  if (!raw || typeof raw !== "object") return {};
  const out: DayAddons = {};
  for (const [day, ids] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(ids)) continue;
    const ok = ids.filter((id): id is string => typeof id === "string" && addonById.has(id));
    if (ok.length > 0) out[day as DayKey] = ok;
  }
  return out;
}
