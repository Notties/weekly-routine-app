import { CheckCircle } from "reicon-react";
import type { Macros } from "@/data/types";
import { ProgressRing } from "@/components/menu-visuals";
import { cn } from "@/lib/utils";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** วงแหวน 1 อัน: ค่าตรงกลาง + ป้าย + ข้อความเทียบเป้าด้านล่าง */
function RingStat({
  label,
  value,
  target,
  unit,
  warnOver,
}: {
  label: string;
  value: number;
  target: number;
  unit: string;
  /** true = เกินเป้าคือเตือน (แคลอรี่) · false = ไม่ถึงเป้าคือเตือน (โปรตีน) */
  warnOver: boolean;
}) {
  const ratio = target > 0 ? value / target : 0;
  const reached = warnOver ? ratio >= 0.92 && ratio <= 1.08 : ratio >= 1;
  const left = Math.round(target - value);
  const note = warnOver
    ? reached
      ? "พอดีแล้ว"
      : left >= 0
      ? `เหลือ ${fmt(left)} ${unit}`
      : `เกิน ${fmt(-left)} ${unit}`
    : left > 0
      ? `ขาดอีก ${fmt(left)} ${unit}`
      : "ถึงเป้าแล้ว";
  return (
    <div className="flex flex-1 flex-col items-center text-center">
      <ProgressRing
        value={ratio}
        done={reached}
        size={88}
        stroke={7}
        label={`${label} ${fmt(value)} จาก ${fmt(target)} ${unit}`}
      >
        <span className="leading-tight">
          <span className="block text-lg font-semibold text-foreground tabular-nums">{fmt(value)}</span>
          <span className="block text-2xs text-muted-foreground">{unit}</span>
        </span>
      </ProgressRing>
      <p className="mt-2 text-sm font-medium text-foreground">{label}</p>
      <p className="text-xs text-muted-foreground tabular-nums">เป้า {fmt(target)} {unit}</p>
      <p
        className={cn(
          "mt-0.5 text-xs font-medium tabular-nums",
          reached ? "text-tag-green-foreground" : warnOver && left < 0 ? "text-tag-orange-foreground" : "text-muted-foreground"
        )}
      >
        {note}
      </p>
    </div>
  );
}

/** แถบเล็กของคาร์บ / ไขมัน */
function MiniBar({ label, value, target }: { label: string; value: number; target: number }) {
  const pct = target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0;
  return (
    <div className="flex-1 rounded-xl bg-background px-3 py-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          <span className="font-semibold text-foreground">{fmt(value)}</span>/{fmt(target)} g
        </span>
      </div>
      <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-chart-1 transition-[width] duration-slow ease-smooth-out" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** การ์ดสรุปโภชนาการของวัน — วงแหวนแคลอรี่กับโปรตีน + แถบคาร์บ ไขมัน + มื้อที่กินแล้ว */
export function DailyNutritionSummary({
  total,
  target,
  eaten,
}: {
  total: Macros;
  target: Macros;
  /** มื้อที่ติ๊กแล้ว (เฉพาะวันนี้) */
  eaten?: { done: number; total: number };
}) {
  return (
    <div className="mt-2 rounded-2xl bg-muted p-4">
      <div className="flex gap-3">
        <RingStat label="แคลอรี่" value={total.kcal} target={target.kcal} unit="kcal" warnOver />
        <RingStat label="โปรตีน" value={total.protein} target={target.protein} unit="g" warnOver={false} />
      </div>
      <div className="mt-3 flex gap-2">
        <MiniBar label="คาร์บ" value={total.carb} target={target.carb} />
        <MiniBar label="ไขมัน" value={total.fat} target={target.fat} />
      </div>
      {eaten && eaten.total > 0 && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
          <CheckCircle
            className={cn("size-4", eaten.done === eaten.total ? "text-success-foreground" : "text-icon")}
          />
          {eaten.done === eaten.total ? "กินครบทุกมื้อแล้ว" : `กินแล้ว ${eaten.done}/${eaten.total} มื้อ`}
        </p>
      )}
    </div>
  );
}
