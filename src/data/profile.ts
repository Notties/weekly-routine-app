import type { Profile } from "./types";

// โปรไฟล์ตัวอย่าง (ไม่ใช่ข้อมูลของคนจริง) — ใช้จนกว่าผู้ใช้จะกรอกของตัวเองในแอป
// ชุดเมนูใน menu-sets.ts คิดปริมาณจากโปรไฟล์นี้ ถ้าแก้ตัวเลขให้รัน `bun run test` ดูว่ายังเข้าเป้า
export const profile: Profile = {
  sex: "ชาย",
  age: 30,
  heightCm: 170,
  weightKg: 66,
  goal: "ลดไขมันแบบรักษากล้าม",
  workoutWindow: "19:00–20:00",
  bodyFatPct: 20,
};
