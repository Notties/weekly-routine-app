import type { DayType } from "@/data/types";

/** ชื่อประเภทวันภาษาไทย (ใช้ในแถบวัน บรรทัดวัน และหน้าโปรไฟล์) */
export function dayTypeInfo(type: DayType): { label: string } {
  switch (type) {
    case "weights":
      return { label: "เล่นเวต" };
    case "cardio":
      return { label: "คาร์ดิโอ" };
    case "rest":
      return { label: "วันพัก" };
  }
}
