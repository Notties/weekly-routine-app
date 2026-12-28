import type { RecipeItem } from "./types";

// ของเติมง่าย ๆ ที่ใส่เพิ่มในวันไหนก็ได้ ใช้ปิดช่องว่างโปรตีนหรือแคลอรี่ของวัน
// ไม่ต้องทำอาหารเพิ่ม (หรือแค่ต้มไข่/เข้าไมโครเวฟ) · วัตถุดิบอ้างชื่อจาก ingredients.ts
// ห้ามใส่เนื้อแช่แข็งที่ต้องแบ่งถุง (ถุงเนื้อรายวันจะคิดไม่ตรง)

export type Addon = {
  id: string;
  emoji: string;
  name: string;
  /** วิธีกินสั้น ๆ */
  how: string;
  ingredients: RecipeItem[];
};

export const addons: Addon[] = [
  {
    id: "ad-egg2",
    emoji: "🥚",
    name: "ไข่ต้ม 2 ฟอง",
    how: "ต้มในเครื่องต้มไข่แบบสุกแข็ง ปอกแล้วกินได้เลย",
    ingredients: [{ name: "ไข่ไก่", grams: 100 }],
  },
  {
    id: "ad-yogurt",
    emoji: "🥣",
    name: "กรีกโยเกิร์ต 150 g",
    how: "ตักใส่ถ้วย กินเปล่า ๆ หรือโรยอบเชยนิดหน่อย",
    ingredients: [{ name: "กรีกโยเกิร์ต", grams: 150 }],
  },
  {
    id: "ad-whey",
    emoji: "🥤",
    name: "เวย์โปรตีน 1 สกู๊ป",
    how: "เขย่ากับน้ำเปล่า 250 มล. ดื่มเป็นของว่าง",
    ingredients: [{ name: "เวย์โปรตีน", grams: 30 }],
  },
  {
    id: "ad-milk",
    emoji: "🥛",
    name: "นมจืด 1 แก้ว",
    how: "1 แก้ว 250 มล. ดื่มคู่มื้อเช้าหรือระหว่างวัน",
    ingredients: [{ name: "นมจืด", grams: 250 }],
  },
  {
    id: "ad-tuna",
    emoji: "🐟",
    name: "ทูน่ากระป๋อง 1 กระป๋อง",
    how: "เทน้ำออก กินคู่ผักสลัดหรือข้าวมื้อไหนก็ได้",
    ingredients: [{ name: "ทูน่ากระป๋อง", grams: 124 }],
  },
  {
    id: "ad-edamame",
    emoji: "🫛",
    name: "ถั่วแระญี่ปุ่น 100 g",
    how: "ใส่ชาม พรมน้ำ เข้าไมโครเวฟ 2 นาที โรยเกลือนิดหน่อย",
    ingredients: [{ name: "ถั่วแระญี่ปุ่น", grams: 100 }],
  },
  {
    id: "ad-banana",
    emoji: "🍌",
    name: "กล้วยหอม 1 ลูก",
    how: "กินเป็นของว่าง ให้พลังงานเร็ว",
    ingredients: [{ name: "กล้วยหอม", grams: 100 }],
  },
  {
    id: "ad-apple",
    emoji: "🍎",
    name: "แอปเปิล 1 ลูก",
    how: "ล้างแล้วกินทั้งเปลือก อิ่มนาน",
    ingredients: [{ name: "แอปเปิล", grams: 150 }],
  },
  {
    id: "ad-almond",
    emoji: "🌰",
    name: "อัลมอนด์ 1 กำมือ",
    how: "กินเป็นของว่าง ประมาณ 20 เม็ด",
    ingredients: [{ name: "อัลมอนด์", grams: 28 }],
  },
  {
    id: "ad-pbtoast",
    emoji: "🍞",
    name: "ขนมปังโฮลวีททาเนยถั่ว",
    how: "ขนมปัง 1 แผ่น ทาเนยถั่ว 1 ช้อนโต๊ะ",
    ingredients: [
      { name: "ขนมปังโฮลวีท", grams: 30 },
      { name: "เนยถั่ว", grams: 16 },
    ],
  },
];
