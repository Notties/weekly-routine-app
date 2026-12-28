"use client";

import * as React from "react";
import { Box, Check, Eraser, Fridge, ShoppingCart, Wallet } from "reicon-react";
import { week, water } from "@/data";
import { SHOP_CATEGORIES, type ShopCategory, type ShopItem } from "@/data/types";
import {
  shoppingTotals,
  splitRecurring,
  itemKey,
  computeShoppingItems,
  countChecked,
} from "@/lib/shopping";
import { monthlyCost, bottlesPerDay, consumptionCost } from "@/lib/cost";
import type { DayAddons } from "@/lib/addons";
import { weeklyIngredientGrams } from "@/lib/prep";
import { ingredientCatalog, pantryStaples } from "@/data/ingredients";
import { useAppStore } from "@/lib/store";
import { baht } from "@/lib/format";
import { ShopItemRow } from "@/components/shop-item-row";
import { PrepView } from "@/components/views/prep-view";
import { FoldCard } from "@/components/fold-card";
import { ProgressRing } from "@/components/menu-visuals";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/** อีโมจิ + สีพื้นของแต่ละหมวด */
const CATEGORY_VISUAL: Record<ShopCategory, { emoji: string; tile: string }> = {
  โปรตีน: { emoji: "🥩", tile: "bg-tag-pink" },
  คาร์บ: { emoji: "🍚", tile: "bg-tag-yellow" },
  ผัก: { emoji: "🥦", tile: "bg-tag-green" },
  ผลไม้: { emoji: "🍎", tile: "bg-tag-orange" },
  ไขมันดี: { emoji: "🥜", tile: "bg-tag-brown" },
  เครื่องปรุง: { emoji: "🧂", tile: "bg-tag-gray" },
};

/** โหมดของหน้าซื้อของ: รายการซื้อ / แบ่งเก็บ (คู่มือหลังซื้อ) */
type ShoppingMode = "list" | "prep";

export function ShoppingView({
  swaps,
  addons,
}: {
  swaps: Record<string, string>;
  addons: DayAddons;
}) {
  const checked = useAppStore((s) => s.checked);
  const toggleChecked = useAppStore((s) => s.toggleChecked);
  const clearChecked = useAppStore((s) => s.clearChecked);
  const [mode, setMode] = React.useState<ShoppingMode>("list");

  // วัตถุดิบคำนวณจากเมนูที่ใช้จริงในสัปดาห์ (เปลี่ยนตามการสลับเมนู)
  const shopping = React.useMemo(
    () => computeShoppingItems(week, swaps, addons),
    [swaps, addons]
  );
  const totals = shoppingTotals(shopping);
  const { weekly, longLasting } = splitRecurring(shopping);
  const checkedCount = countChecked(shopping, checked);
  const longTotal = longLasting.reduce((s, i) => s + i.price, 0);

  // ค่าใช้จ่ายรายเดือน (ค่ากิน + ค่าน้ำดื่ม)
  const cost = monthlyCost(shopping, water);
  const bpd = bottlesPerDay(water.litersPerDay, water.pack.literEach);

  // ต้นทุน "ตามที่กินจริง" — กรัมที่ใช้ × ราคาต่อกรัม (แพ็คใหญ่กินข้ามสัปดาห์ไม่ถูกนับซ้ำ)
  const trueCost = React.useMemo(
    () =>
      consumptionCost(weeklyIngredientGrams(week, swaps, addons), [
        ...ingredientCatalog,
        ...pantryStaples,
      ]),
    [swaps, addons]
  );
  const trueMonthly = trueCost.monthlyBaht + cost.waterPerMonth;

  return (
    <Tabs
      value={mode}
      onValueChange={(v) => setMode(v as ShoppingMode)}
      className="mt-2 gap-5"
    >
      <TabsList className="w-full">
        <TabsTrigger value="list">
          <ShoppingCart data-icon="inline-start" />
          รายการซื้อ
        </TabsTrigger>
        <TabsTrigger value="prep">
          <Fridge data-icon="inline-start" />
          แบ่งและเก็บ
        </TabsTrigger>
      </TabsList>

      <TabsContent value="list">
        {/* สรุป */}
        <div className="rounded-2xl bg-muted p-4">
          <div className="flex items-center gap-4">
            <ProgressRing
              value={shopping.length ? checkedCount / shopping.length : 0}
              done={shopping.length > 0 && checkedCount === shopping.length}
              size={64}
              label={`ซื้อแล้ว ${checkedCount} จาก ${shopping.length} อย่าง`}
            >
              <span className="text-center leading-tight">
                <span className="block text-base font-semibold text-foreground tabular-nums">
                  {checkedCount}/{shopping.length}
                </span>
                <span className="block text-2xs text-muted-foreground">ซื้อแล้ว</span>
              </span>
            </ProgressRing>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">งบสัปดาห์นี้</p>
              <p className="text-2xl font-semibold text-foreground tabular-nums">
                {baht(totals.weeklyTotal)}
              </p>
              <p className="text-xs text-muted-foreground tabular-nums">
                เฉลี่ย {baht(totals.perDay)}/วัน
              </p>
            </div>
            {checkedCount > 0 && (
              <Button variant="ghost" className="shrink-0" onClick={clearChecked}>
                <Eraser data-icon="inline-start" />
                ล้างที่ติ๊ก
              </Button>
            )}
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-2">
            {[
              { icon: ShoppingCart, label: "ของสด", value: baht(totals.weeklyTotal) },
              { icon: Box, label: "ของใช้นาน", value: baht(longTotal) },
              { icon: Wallet, label: "รวมรอบนี้", value: baht(totals.grandTotal) },
            ].map((t) => (
              <div key={t.label} className="rounded-xl bg-background px-2.5 py-2">
                <dt className="flex items-center gap-1 text-xs text-muted-foreground">
                  <t.icon className="size-3.5" />
                  {t.label}
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">{t.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <Section title="ซื้อทุกสัปดาห์" action={`${weekly.length} อย่าง`} className="mt-6">
          <CategoryCards items={weekly} checked={checked} onToggle={toggleChecked} />
        </Section>

        <FoldCard
          icon={Box}
          tone="brown"
          title="ของใช้นาน"
          meta={`${longLasting.length} อย่าง · ${baht(longTotal)}`}
          className="mt-6"
        >
          <p className="text-xs text-muted-foreground">
            ซื้อครั้งเดียว ใช้ได้หลายสัปดาห์ ถ้ามีอยู่แล้วติ๊กข้ามได้เลย
          </p>
          <CategoryList items={longLasting} checked={checked} onToggle={toggleChecked} />
        </FoldCard>

        <FoldCard
          icon={Wallet}
          tone="green"
          title="ค่าใช้จ่ายต่อเดือน"
          meta={`ใช้จริง ~${baht(trueMonthly)}`}
          className="mt-2"
        >
          <dl className="text-sm">
            <CostRow
              label="ค่ากินจริงต่อเดือน"
              hint={`คิดเฉพาะที่กินจริง รวมน้ำ ≈ ${baht(Math.round(trueMonthly / 30))}/วัน (อาหาร ${baht(trueCost.weeklyBaht)}/สัปดาห์)`}
              value={baht(trueMonthly)}
            />
            <CostRow label="ค่าอาหาร ถ้าคิดเต็มแพ็ก" value={baht(cost.foodPerMonth)} />
            <CostRow
              label="ค่าน้ำดื่ม"
              hint={`${cost.waterPacksPerMonth} แพ็ก (${cost.waterBottlesPerMonth} ขวด)`}
              value={baht(cost.waterPerMonth)}
            />
            <CostRow label="ซื้อครั้งแรก" value={baht(cost.totalPerMonth)} />
          </dl>
          <p className="mt-3 text-sm text-muted-foreground">
            ของแพ็กใหญ่อย่างวอลนัท นมแพ็ก 12 หรือกะหล่ำทั้งหัว กินได้หลายสัปดาห์
            ครั้งแรกเลยจ่ายเยอะหน่อย หลังจากนั้นจะใกล้กับ “ค่ากินจริงต่อเดือน”
          </p>
          <p className="mt-2 text-sm text-muted-foreground tabular-nums">
            ดื่มน้ำวันละ ~{water.litersPerDay} ลิตร ({bpd} ขวด)
            {` · เดือนละ ~${cost.waterBottlesPerMonth} ขวด`}
          </p>
        </FoldCard>
      </TabsContent>

      <TabsContent value="prep">
        <PrepView swaps={swaps} addons={addons} />
      </TabsContent>
    </Tabs>
  );
}

/** ของที่ยังไม่ซื้ออยู่บน ของที่ติ๊กแล้วลงไปอยู่ล่าง (ลำดับเดิมในแต่ละกลุ่ม) */
function uncheckedFirst(items: ShopItem[], checked: Record<string, boolean>): ShopItem[] {
  return [
    ...items.filter((i) => !checked[itemKey(i)]),
    ...items.filter((i) => checked[itemKey(i)]),
  ];
}

/** การ์ดต่อหมวด: อีโมจิหมวด + ซื้อแล้วกี่อย่าง + ยอด แล้วตามด้วยแถวติ๊ก (ที่ซื้อแล้วลงล่าง) */
function CategoryCards({
  items,
  checked,
  onToggle,
}: {
  items: ShopItem[];
  checked: Record<string, boolean>;
  onToggle: (key: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {SHOP_CATEGORIES.map((cat) => {
        const catItems = items.filter((i) => i.category === cat);
        if (catItems.length === 0) return null;
        const catTotal = catItems.reduce((s, i) => s + i.price, 0);
        const done = catItems.filter((i) => checked[itemKey(i)]).length;
        const allDone = done === catItems.length;
        const v = CATEGORY_VISUAL[cat];
        return (
          <div
            key={cat}
            className={cn(
              "rounded-xl border bg-background transition-colors duration-slow",
              allDone ? "border-success-foreground/30 bg-success/30" : "border-border"
            )}
          >
            <div className="flex items-center gap-3 p-3">
              <span
                aria-hidden="true"
                className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg text-base", v.tile)}
              >
                {v.emoji}
              </span>
              <h3 className="min-w-0 flex-1 text-sm font-medium text-foreground">{cat}</h3>
              {allDone ? (
                <span className="flex items-center gap-1 text-xs font-medium text-tag-green-foreground">
                  <Check className="size-3.5" />
                  ครบ
                </span>
              ) : (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {done}/{catItems.length}
                </span>
              )}
              <span className="w-14 shrink-0 text-right text-sm font-medium text-foreground tabular-nums">
                {baht(catTotal)}
              </span>
            </div>
            <div className="border-t border-border px-3">
              {uncheckedFirst(catItems, checked).map((item) => {
                const key = itemKey(item);
                return (
                  <ShopItemRow
                    key={key}
                    item={item}
                    checked={!!checked[key]}
                    onToggle={() => onToggle(key)}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** รายการแบ่งตามหมวดแบบเรียบ (ใช้ในการ์ดของใช้นาน): หัวหมวดตัวเล็ก + ยอด แล้วตามด้วยแถวติ๊ก */
function CategoryList({
  items,
  checked,
  onToggle,
}: {
  items: ShopItem[];
  checked: Record<string, boolean>;
  onToggle: (key: string) => void;
}) {
  return (
    <>
      {SHOP_CATEGORIES.map((cat) => {
        const catItems = items.filter((i) => i.category === cat);
        if (catItems.length === 0) return null;
        const catTotal = catItems.reduce((s, i) => s + i.price, 0);
        return (
          <div key={cat}>
            <div className="flex items-center justify-between pt-3 pb-1 text-xs font-medium text-muted-foreground">
              <h3>{cat}</h3>
              <span className="tabular-nums">{baht(catTotal)}</span>
            </div>
            {uncheckedFirst(catItems, checked).map((item) => {
              const key = itemKey(item);
              return (
                <ShopItemRow
                  key={key}
                  item={item}
                  checked={!!checked[key]}
                  onToggle={() => onToggle(key)}
                />
              );
            })}
          </div>
        );
      })}
    </>
  );
}

function CostRow({
  label,
  hint,
  value,
}: {
  label: string;
  hint?: string;
  value: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border py-2 last:border-0">
      <dt className="min-w-0">
        <span className="block text-foreground">{label}</span>
        {hint && (
          <span className="block text-xs text-muted-foreground tabular-nums">
            {hint}
          </span>
        )}
      </dt>
      <dd className="shrink-0 font-medium tabular-nums">{value}</dd>
    </div>
  );
}
