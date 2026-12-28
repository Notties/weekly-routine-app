import {
  ClipboardList,
  Dumbbell,
  ForkKnife,
  ShoppingCart,
  BookOpen,
  type IconComponent,
} from "reicon-react";

export type TabKey =
  | "routine"
  | "workout"
  | "meal"
  | "shopping"
  | "menu"
  | "me";

export type NavItem = {
  value: Exclude<TabKey, "me">;
  label: string;
  Icon: IconComponent;
  /** day = ผูกกับวันที่เลือก (โชว์แถบเลือกวัน) · week = ทั้งสัปดาห์ */
  scope: "day" | "week";
};

export const NAV_ITEMS: NavItem[] = [
  { value: "routine", label: "รูทีน", Icon: ClipboardList, scope: "day" },
  { value: "workout", label: "ออกกำลัง", Icon: Dumbbell, scope: "day" },
  { value: "meal", label: "อาหาร", Icon: ForkKnife, scope: "day" },
  { value: "shopping", label: "ซื้อของ", Icon: ShoppingCart, scope: "week" },
  { value: "menu", label: "เมนู", Icon: BookOpen, scope: "week" },
];

export function isDayTab(tab: TabKey): boolean {
  return NAV_ITEMS.some((item) => item.value === tab && item.scope === "day");
}

export function tabLabel(tab: TabKey): string {
  if (tab === "me") return "โปรไฟล์";
  return NAV_ITEMS.find((item) => item.value === tab)?.label ?? "";
}
