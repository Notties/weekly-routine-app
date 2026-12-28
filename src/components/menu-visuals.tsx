import type * as React from "react";
import {
  Bolt,
  Cake,
  CalendarDays,
  ChartPie,
  Cookie,
  Dumbbell,
  Flame,
  HeartPulse,
  Leaf,
  Moon,
  Plate,
  Repeat,
  ShieldAlert,
  Sun,
  Sunrise,
} from "reicon-react";
import type { MealSlot } from "@/data/types";
import type { ProteinSource } from "@/lib/planner";
import { cn } from "@/lib/utils";

// ไอคอนและสีที่ใช้ร่วมกันในหน้าเมนู (ชนิดมื้อ ชนิดปัญหา แหล่งโปรตีน)

type IconType = React.ComponentType<{ className?: string }>;

/** ชื่อคลาสพื้น + สีตัวอักษรของกล่องไอคอนแต่ละโทน */
const TONE_CLASS = {
  yellow: "bg-tag-yellow text-tag-yellow-foreground",
  orange: "bg-tag-orange text-tag-orange-foreground",
  blue: "bg-tag-blue text-tag-blue-foreground",
  purple: "bg-tag-purple text-tag-purple-foreground",
  green: "bg-tag-green text-tag-green-foreground",
  pink: "bg-tag-pink text-tag-pink-foreground",
  red: "bg-tag-red text-tag-red-foreground",
  gray: "bg-tag-gray text-tag-gray-foreground",
  brown: "bg-tag-brown text-tag-brown-foreground",
} as const;
export type Tone = keyof typeof TONE_CLASS;

export const SLOT_VISUAL: Record<MealSlot, { icon: IconType; tone: Tone; short: string }> = {
  breakfast: { icon: Sunrise, tone: "yellow", short: "เช้า" },
  lunch: { icon: Sun, tone: "orange", short: "กลางวัน" },
  preworkout: { icon: Bolt, tone: "blue", short: "ก่อนเล่น" },
  postworkout: { icon: Dumbbell, tone: "purple", short: "หลังเล่น" },
  snack: { icon: Cookie, tone: "green", short: "ของว่าง" },
  dinner: { icon: Moon, tone: "blue", short: "เย็น" },
  dessert: { icon: Cake, tone: "pink", short: "ของหวาน" },
};

/** ไอคอนตามชนิดปัญหา (ส่วนหน้าของ key เช่น "fish", "protein:mon") */
const ISSUE_VISUAL: Record<string, { icon: IconType; tone: Tone }> = {
  empty: { icon: Plate, tone: "gray" },
  protein: { icon: Dumbbell, tone: "purple" },
  kcalHigh: { icon: Flame, tone: "red" },
  kcalLow: { icon: Flame, tone: "yellow" },
  repeat: { icon: Repeat, tone: "orange" },
  consec: { icon: CalendarDays, tone: "orange" },
  cap: { icon: ShieldAlert, tone: "red" },
  fish: { icon: HeartPulse, tone: "blue" },
  source: { icon: ChartPie, tone: "brown" },
  light: { icon: Leaf, tone: "green" },
  heavy: { icon: Flame, tone: "yellow" },
  not: { icon: ChartPie, tone: "brown" },
  free: { icon: ShieldAlert, tone: "red" },
};

export function issueVisual(key: string) {
  return ISSUE_VISUAL[key.split(":")[0]] ?? { icon: ShieldAlert, tone: "gray" as Tone };
}

export const SOURCE_VISUAL: Record<ProteinSource, { emoji: string; color: string }> = {
  ไก่: { emoji: "🍗", color: "var(--tag-orange-foreground)" },
  หมู: { emoji: "🥩", color: "var(--tag-pink-foreground)" },
  เนื้อวัว: { emoji: "🐄", color: "var(--tag-red-foreground)" },
  ปลา: { emoji: "🐟", color: "var(--tag-blue-foreground)" },
  กุ้งและหมึก: { emoji: "🦐", color: "var(--tag-purple-foreground)" },
  ไข่: { emoji: "🥚", color: "var(--tag-yellow-foreground)" },
  นมและเวย์: { emoji: "🥛", color: "var(--tag-gray-foreground)" },
  เต้าหู้และถั่ว: { emoji: "🫘", color: "var(--tag-green-foreground)" },
};

/** กล่องไอคอนสี่เหลี่ยมมนตามโทน */
export function IconTile({
  icon: Icon,
  tone,
  size = "md",
  className,
}: {
  icon: IconType;
  tone: Tone;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center",
        size === "sm" && "size-6 rounded-md",
        size === "md" && "size-8 rounded-lg",
        size === "lg" && "size-10 rounded-xl",
        TONE_CLASS[tone],
        className
      )}
    >
      <Icon className={size === "sm" ? "size-3.5" : size === "md" ? "size-4" : "size-5"} />
    </span>
  );
}

/** วงแหวนความคืบหน้า (0–1) พร้อมเนื้อหาตรงกลาง */
export function ProgressRing({
  value,
  size = 56,
  stroke = 6,
  done = false,
  children,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  done?: boolean;
  children?: React.ReactNode;
  label: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <span
      role="img"
      aria-label={label}
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--secondary)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={done ? "var(--success-foreground)" : "var(--chart-1)"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          className="transition-[stroke-dashoffset] duration-slow ease-smooth-out"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">{children}</span>
    </span>
  );
}
