"use client";

import * as React from "react";
import {
  ChartBar,
  ChefHat,
  ClipboardCheck,
  Fridge,
  ShieldCheck,
  Snowflake,
  Weight,
} from "reicon-react";
import { week } from "@/data";
import {
  prepDayChecklist,
  dailyKitchenFlow,
  weighItems,
  safetyRules,
} from "@/data/prep-guide";
import { STORAGE_ZONE_LABEL, type StorageZone } from "@/data/types";
import type { DayAddons } from "@/lib/addons";
import {
  meatBags,
  weeklyIngredientGrams,
  groupByStorageZone,
  countableItems,
} from "@/lib/prep";
import { ingredientEmoji } from "@/lib/shopping";
import { useToday } from "@/hooks/use-today";
import { StepList, BulletList } from "@/components/blocks";
import { FoldCard } from "@/components/fold-card";
import { IconTile } from "@/components/menu-visuals";
import { Badge, BadgeDot } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/** สีแท็กประจำโซนเก็บ */
const ZONE_TAG: Record<StorageZone, "green" | "blue" | "yellow"> = {
  fridge: "green",
  freezer: "blue",
  pantry: "yellow",
};

const ZONE_ORDER: StorageZone[] = ["fridge", "freezer", "pantry"];

/**
 * โหมด "แบ่งเก็บ" ของหน้าซื้อของ — คู่มือหลังซื้อสำหรับมือใหม่
 * ตัวเลขถุงเนื้อ/กรัมรวมคำนวณจากเมนูที่ใช้จริง (อัปเดตตามการสลับเมนู)
 */
export function PrepView({
  swaps,
  addons,
}: {
  swaps: Record<string, string>;
  addons: DayAddons;
}) {
  const today = useToday();
  const bags = React.useMemo(() => meatBags(week, swaps), [swaps]);
  const totals = React.useMemo(
    () => weeklyIngredientGrams(week, swaps, addons),
    [swaps, addons]
  );
  const zones = React.useMemo(
    () => groupByStorageZone(totals.map((t) => t.name)),
    [totals]
  );
  const counts = React.useMemo(
    () => countableItems(week, swaps, addons),
    [swaps, addons]
  );
  const meatTotal = bags.reduce((s, b) => s + b.total, 0);
  const usedTotals = totals.filter((t) => t.grams > 0);
  // ถุงของพรุ่งนี้ = ถุงที่ต้องย้ายลงมาละลายคืนนี้
  const todayIdx = today ? week.findIndex((d) => d.key === today.key) : -1;
  const tomorrowKey = todayIdx >= 0 ? week[(todayIdx + 1) % week.length].key : null;

  return (
    <>
      {/* ถุงเนื้อรายวัน */}
      <div className="rounded-2xl bg-muted p-4">
        <div className="flex items-center gap-3">
          <IconTile icon={Snowflake} tone="blue" size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-foreground">แบ่งเนื้อเป็นถุงรายวัน</h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              รวม {meatTotal.toLocaleString()} g · 1 ถุง = 1 วัน
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          วันซื้อของ ชั่งเนื้อใส่ถุงซิปตามนี้ เขียนชื่อวันติดไว้ ทั้งสัปดาห์ไม่ต้องชั่งอีก
        </p>
        <ul className="mt-3 flex flex-col gap-1.5">
          {bags.map((bag) => (
            <li key={bag.day} className="flex items-center gap-3 rounded-xl bg-background px-3 py-2">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
                {bag.short}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-foreground tabular-nums">
                  {bag.items.length > 0
                    ? bag.items.map((i) => `${i.name} ${i.grams} g`).join(" + ")
                    : "ไม่มีเนื้อต้องแบ่ง"}
                </span>
                {bag.day === tomorrowKey && bag.total > 0 && (
                  <span className="mt-0.5 flex">
                    <Badge variant="info">ย้ายลงมาละลายคืนนี้</Badge>
                  </span>
                )}
              </span>
              <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
                {bag.total > 0 ? `${bag.total} g` : "—"}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          ถุงพรุ่งนี้ไว้ช่องแช่เย็น ที่เหลือไว้ช่องแช่แข็ง ก่อนนอนย้ายถุงวันถัดไปลงมาละลาย
        </p>
      </div>

      <div className="mt-3 flex flex-col gap-2">
        <FoldCard
          icon={ChartBar}
          tone="purple"
          title="ใช้อะไรเท่าไหร่"
          meta={`${usedTotals.length} อย่าง`}
        >
          <p className="text-xs text-muted-foreground">
            รวมทุกมื้อทั้งสัปดาห์ เปลี่ยนเมนูแล้วตัวเลขเปลี่ยนตาม
          </p>
          <Table aria-label="วัตถุดิบที่ใช้จริงสัปดาห์นี้" className="mt-1">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>วัตถุดิบ</TableHead>
                <TableHead className="text-right">กรัม</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usedTotals.map((t) => (
                <TableRow key={t.name}>
                  <TableCell className="whitespace-normal">
                    <span aria-hidden="true" className="mr-1.5">
                      {ingredientEmoji(t.name)}
                    </span>
                    {t.name}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground tabular-nums">
                    {t.grams.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </FoldCard>

        <FoldCard icon={Fridge} tone="green" title="เก็บอะไรไว้ตรงไหน">
          <p className="text-xs text-muted-foreground">เฉพาะของที่ใช้สัปดาห์นี้</p>
          {ZONE_ORDER.map((zone) => {
            const items = zones[zone];
            if (items.length === 0) return null;
            const { label, temp } = STORAGE_ZONE_LABEL[zone];
            return (
              <div key={zone} className="mt-3">
                <div className="flex items-center justify-between gap-2 pb-1">
                  <h3>
                    <Badge variant={ZONE_TAG[zone]} className="text-xs">
                      <BadgeDot />
                      {label}
                    </Badge>
                  </h3>
                  <span className="text-xs text-muted-foreground tabular-nums">{temp}</span>
                </div>
                <ul>
                  {items.map((item) => (
                    <li key={item.name} className="border-b border-border py-2.5 last:border-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium">
                          <span aria-hidden="true" className="mr-1.5">
                            {item.emoji}
                          </span>
                          {item.name}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                          {item.storage.life}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.storage.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </FoldCard>

        <FoldCard icon={ClipboardCheck} tone="yellow" title="เช็กลิสต์วันซื้อของ" meta="~30 นาที">
          <StepList steps={prepDayChecklist} />
        </FoldCard>

        <FoldCard icon={ChefHat} tone="orange" title="งานครัวแต่ละวัน">
          <StepList steps={dailyKitchenFlow} />
        </FoldCard>

        <FoldCard icon={Weight} tone="blue" title="อะไรต้องชั่ง อะไรนับได้">
          <h3 className="text-sm font-medium">ต้องชั่ง (กด tare ให้เป็น 0 ก่อน)</h3>
          <BulletList items={weighItems} className="mt-2" />
          <h3 className="mt-4 text-sm font-medium">นับได้ ไม่ต้องชั่ง</h3>
          <BulletList items={counts} className="mt-2" />
        </FoldCard>

        <FoldCard icon={ShieldCheck} tone="red" title="กินให้ปลอดภัย">
          <StepList steps={safetyRules} />
        </FoldCard>
      </div>
    </>
  );
}
