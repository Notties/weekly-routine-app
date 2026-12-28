import { week } from "./week";
import type { Day, DayKey, MenuSet } from "./types";

/**
 * สร้าง meals ของชุดจากแพตเทิร์น — วันเวตใช้ weights, วันอื่นใช้ rest แล้วทับด้วย overrides
 * (คืน array ใหม่ทุกวัน ไม่แชร์กับแพตเทิร์น)
 */
export function fromPattern(
  week: Day[],
  pattern: { weights: string[]; rest: string[] },
  overrides: Partial<Record<DayKey, string[]>> = {}
): Record<DayKey, string[]> {
  const meals = {} as Record<DayKey, string[]>;
  for (const day of week) {
    const base =
      overrides[day.key] ?? (day.type === "weights" ? pattern.weights : pattern.rest);
    meals[day.key] = [...base];
  }
  return meals;
}

/** วันพักแบบ B (พฤหัส · อาทิตย์) สลับกับ rest ของอังคาร · เสาร์ — เสาร์กับอาทิตย์จะได้ไม่ซ้ำกัน */
function restB(ids: string[]): Partial<Record<DayKey, string[]>> {
  return { thu: ids, sun: ids };
}

// ชุดเริ่มต้น = แผนใน week.ts ตรง ๆ (ไม่คัดลอก id มือ)
const starterMeals = fromPattern(
  week,
  { weights: [], rest: [] },
  Object.fromEntries(week.map((d) => [d.key, d.meals.map((m) => m.recipeId)]))
);

/** ชุดเมนูทั้งหมด — เรียงตามตารางชุดใน spec */
export const menuSets: MenuSet[] = [
  {
    id: "starter",
    emoji: "🍗",
    name: "เริ่มต้น",
    tagline: "ไก่ หมู และไข่ เตรียมทำล่วงหน้าได้ทั้งสัปดาห์",
    highlights: ["อกไก่ทอดกระทะ", "หมูสันใน"],
    meals: starterMeals,
  },
  {
    id: "dory",
    emoji: "🐟",
    name: "ดอรี่ประหยัด",
    tagline: "ปลาดอรี่โปรตีนสูงราคาเบา ทำง่าย งบรายสัปดาห์ถูกกว่าชุดเริ่มต้น",
    highlights: ["ดอรี่นึ่งมะนาว", "ข้าวต้มปลา"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat", "ln-dory-garlic", "pw-banana", "po-dory-lime"],
        rest: ["bf-oat-whey", "ln-dory-ginger", "sn-yogurt", "dn-dory-congee"],
      },
      restB(["bf-yogurt-oat", "ln-dory-fried-rice", "sn-whey-milk", "dn-tomyum-dory"])
    ),
  },
  {
    id: "saba-salmon",
    emoji: "🍣",
    name: "ซาบะแซลมอน",
    tagline: "ปลาที่มีไขมันดีอย่างซาบะและแซลมอน อิ่มนาน โปรตีนสูง",
    highlights: ["ซาบะย่าง", "แซลมอนเทอริยากิ"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat", "ln-dory-garlic", "pw-banana", "po-salmon-teriyaki"],
        rest: ["bf-oat-whey", "ln-dory-ginger", "sn-yogurt", "dn-dory-congee"],
      },
      restB(["bf-yogurt-oat", "ln-saba-grill", "sn-edamame", "dn-miso-tofu"])
    ),
  },
  {
    id: "shrimp-squid",
    emoji: "🦐",
    name: "กุ้งหมึก",
    tagline: "กุ้งกับหมึกสุกเร็ว ไขมันต่ำ ทำเสร็จในไม่กี่นาที",
    highlights: ["กุ้งผัดกระเทียม", "ต้มยำกุ้งน้ำใส"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat-whey", "ln-shrimp-garlic", "pw-banana", "po-chicken"],
        rest: ["bf-chicken-congee", "ln-chicken", "sn-yogurt", "dn-tomyum-shrimp"],
      },
      restB(["bf-yogurt-oat", "ln-steamed-chicken", "sn-whey-milk", "dn-squid-lime"])
    ),
  },
  {
    id: "japanese",
    emoji: "🍱",
    name: "ญี่ปุ่น",
    tagline: "ไก่เทอริยากิกับซุปมิโสะ รสอ่อนละมุน ทำง่ายด้วยซอสสำเร็จรูป",
    highlights: ["ไก่เทอริยากิ", "ซุปมิโสะเต้าหู้"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat", "ln-teriyaki-chicken", "pw-banana", "po-chicken"],
        rest: ["bf-oat-whey", "ln-miso-chicken", "sn-edamame", "dn-miso-tofu"],
      },
      restB(["bf-yogurt-oat", "ln-saba-grill", "sn-whey-milk", "dn-steamed-chicken"])
    ),
  },
  {
    id: "beef",
    emoji: "🥩",
    name: "เนื้อวัว",
    tagline: "เนื้อวัวบดทำผัดกะเพราและแฮมเบิร์ก โปรตีนสูง ได้ธาตุเหล็กด้วย",
    highlights: ["กะเพราเนื้อ", "แฮมเบิร์กเนื้อ"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat", "ln-beef-pepper", "pw-banana", "po-chicken"],
        rest: ["bf-oat-whey", "ln-kaprao-beef", "sn-yogurt", "dn-hamburg-beef"],
      },
      restB(["bf-yogurt-oat", "ln-beef-onion-rice", "sn-whey-milk", "dn-steamed-chicken"])
    ),
  },
  {
    id: "pork",
    emoji: "🐷",
    name: "หมูสับ",
    tagline: "หมูสับนึ่ง ผัดกะเพรา และแกงจืด งบเบา ใช้วัตถุดิบซ้ำกันเยอะ",
    highlights: ["หมูสับนึ่ง", "แกงจืดเต้าหู้หมูสับ"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat", "ln-pork-ginger", "pw-banana", "po-kaprao-pork"],
        rest: ["bf-oat-whey", "ln-steamed-pork", "sn-yogurt", "dn-tofu-pork-soup"],
      },
      restB(["bf-yogurt-oat", "ln-pork-fried-rice", "sn-whey-milk", "dn-pork-congee"])
    ),
  },
  {
    id: "no-cook",
    emoji: "🥫",
    name: "ไม่ต้องทำครัว",
    tagline: "ไม่ต้องใช้กระทะ ไม่ต้องยืนหน้าเตา ใช้แค่หม้อหุงข้าว ไมโครเวฟ และของพร้อมกิน มื้อเบาเป็นทูน่าสำเร็จรูป",
    highlights: ["ยำทูน่า", "แซนด์วิชทูน่า"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat", "ln-steamed-chicken", "pw-banana", "po-steamed-chicken"],
        rest: ["bf-tuna-sandwich", "ln-khao-man-gai", "sn-yam-tuna", "dn-steamed-chicken"],
      },
      restB(["bf-yogurt-oat", "ln-steamed-pork", "sn-yogurt", "dn-chicken-salad"])
    ),
  },
  {
    id: "rice-cooker",
    emoji: "🍚",
    name: "หม้อหุงข้าวใบเดียว",
    tagline: "ทำทุกมื้อหลักด้วยหม้อหุงข้าวใบเดียว ไม่ต้องตั้งกระทะ ล้างน้อย",
    highlights: ["ข้าวมันไก่", "โจ๊กไก่"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat", "ln-khao-man-gai", "pw-banana", "po-soy-chicken"],
        rest: ["bf-chicken-congee", "ln-steamed-minced-chicken", "sn-yogurt", "dn-pork-congee"],
      },
      restB(["bf-yogurt-oat", "ln-steamed-pork", "sn-edamame", "dn-chicken-ginger-soup"])
    ),
  },
  {
    id: "thai-spicy",
    emoji: "🌶️",
    name: "ไทยรสจัด",
    tagline: "กะเพรา ลาบ ต้มยำ รสจัดจ้านกินไม่เบื่อ แต่ไขมันต่ำโปรตีนสูง",
    highlights: ["ลาบไก่", "ต้มยำปลา"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat", "ln-kaprao-chicken", "pw-banana", "po-chicken"],
        rest: ["bf-oat-whey", "ln-larb-chicken", "sn-yogurt", "dn-tomyum-dory"],
      },
      restB(["bf-yogurt-oat", "ln-chicken-jaew", "sn-whey-milk", "dn-tomsaeb-chicken"])
    ),
  },
  {
    id: "light-dinner",
    emoji: "🥗",
    name: "เบาแป้งตอนเย็น",
    tagline: "มื้อเย็นวันพักเป็นสลัดอกไก่กับซุปผัก ไม่มีข้าว แป้ง หรือขนมปัง แต่แคลอรี่ทั้งวันยังครบ",
    highlights: ["สลัดอกไก่", "ซุปผักใส่ไก่"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat", "ln-chicken", "pw-banana", "po-chicken"],
        rest: ["bf-chicken-congee", "ln-khao-man-gai", "sn-yogurt", "dn-chicken-salad"],
      },
      restB(["bf-yogurt-oat", "ln-dory-garlic", "sn-milk-apple", "dn-chicken-veg-soup"])
    ),
  },
  {
    id: "western",
    emoji: "🍝",
    name: "สไตล์ฝรั่ง",
    tagline: "สเต๊กอกไก่พริกไทยดำกับมันบด และพาสต้าทูน่า เปลี่ยนรสจากอาหารไทยประจำวัน",
    highlights: ["สเต๊กอกไก่", "พาสต้าทูน่า"],
    meals: fromPattern(
      week,
      {
        weights: ["bf-oat", "ln-chicken-steak", "pw-bread", "po-chicken"],
        rest: ["bf-oat-whey", "ln-chicken", "sn-yogurt", "dn-tuna-pasta"],
      },
      restB(["bf-yogurt-oat", "ln-chicken-pasta", "sn-milk-apple", "dn-chicken-salad"])
    ),
  },
];
