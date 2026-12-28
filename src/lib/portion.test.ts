import { describe, it, expect } from "bun:test";
import { portionLabel } from "./portion";

describe("portionLabel — แปลงกรัมเป็นหน่วยบ้าน ๆ", () => {
  it("ไข่ 150 g → 3 ฟอง", () => {
    expect(portionLabel("ไข่ไก่", 150)).toBe("3 ฟอง (150 g)");
  });

  it("กล้วย 120 g → 1.2 ลูก (ทศนิยม 1 ตำแหน่ง)", () => {
    expect(portionLabel("กล้วยหอม", 120)).toBe("1.2 ลูก (120 g)");
  });

  it("เวย์ 30 g → 1 สกู๊ป · เนยถั่ว 16 g → 1 ช้อนโต๊ะ", () => {
    expect(portionLabel("เวย์โปรตีน", 30)).toBe("1 สกู๊ป (30 g)");
    expect(portionLabel("เนยถั่ว", 16)).toBe("1 ช้อนโต๊ะ (16 g)");
  });

  it("ของที่ต้องชั่ง (ไม่มีหน่วยนับ) → กรัมล้วน", () => {
    expect(portionLabel("ข้าวหอมมะลิ", 220)).toBe("220 g");
    expect(portionLabel("อกไก่", 200)).toBe("200 g");
  });

  it("ต่ำกว่าครึ่งหน่วย → กรัมล้วน (นม 30 g ไม่ใช่ 0.1 กล่อง)", () => {
    expect(portionLabel("นมจืด", 30)).toBe("30 g");
  });

  it("ชื่อที่ไม่รู้จัก → กรัมล้วน ไม่พัง", () => {
    expect(portionLabel("ไม่มีจริง", 99)).toBe("99 g");
  });
});
