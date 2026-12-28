"use client";

import * as React from "react";
import { Check, ChevronDown } from "reicon-react";
import { week } from "@/data";
import { MEAL_SLOT_LABEL, type MenuSet, type ShopItem } from "@/data/types";
import {
  STARTER_SET_ID,
  getMenuSet,
  manualChanges,
  recipesNewToPlan,
  setShoppingItems,
  setSummary,
  setSwaps,
  setTier,
} from "@/lib/menu-sets";
import { baht } from "@/lib/format";
import { getRecipe, resolveDay } from "@/lib/meals";
import { shopQtyText, splitRecurring } from "@/lib/shopping";
import { useAppStore } from "@/lib/store";
import { dayTypeInfo } from "@/components/day-type-badge";
import { FoldRow } from "@/components/fold-row";
import { TierBadge } from "@/components/menu-set-row";
import { RecipeDetails } from "@/components/recipe-details";
import { Section } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const DAY_SHORT = Object.fromEntries(week.map((d) => [d.key, d.short]));

function Stat({
  value,
  label,
}: {
  value: React.ReactNode;
  label: string;
}) {
  return (
    <div className="rounded-md bg-muted px-3 py-2">
      <p className="text-base font-semibold text-foreground tabular-nums">
        {value}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function ShopLine({ item }: { item: ShopItem }) {
  return (
    <div className="flex items-start gap-3 border-b border-border py-2.5">
      {item.emoji && (
        <span aria-hidden="true" className="pt-0.5 text-xl">
          {item.emoji}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-base">{item.name}</span>
        <span className="line-clamp-2 text-xs text-muted-foreground">
          {shopQtyText(item)}
        </span>
      </span>
      <span className="shrink-0 pt-px text-sm font-medium tabular-nums">
        {baht(item.price)}
      </span>
    </div>
  );
}

/** แผ่นรายละเอียดชุดเมนู — คำนวณสรุปกับสถานะปุ่มจาก store เอง */
export function MenuSetSheet({
  set,
  open,
  onOpenChange,
  onApply,
}: {
  set: MenuSet;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: () => void;
}) {
  const swaps = useAppStore((s) => s.swaps);
  const activeSetId = useAppStore((s) => s.activeSetId);

  const summary = React.useMemo(() => setSummary(set, week), [set]);
  const starterCost = React.useMemo(
    () => setSummary(getMenuSet(STARTER_SET_ID)!, week).weeklyCost,
    []
  );
  const tier = setTier(summary.weeklyCost, starterCost);
  const fresh = React.useMemo(
    () => recipesNewToPlan(set, week, swaps),
    [set, swaps]
  );
  const shopping = React.useMemo(() => setShoppingItems(set, week), [set]);
  const { weekly, longLasting } = splitRecurring(shopping);
  const oneTime = longLasting.reduce((s, i) => s + i.price, 0);
  const days = React.useMemo(() => {
    const sw = setSwaps(set, week);
    return week.map((d) => resolveDay(d, sw));
  }, [set]);

  const active = activeSetId === set.id;
  const activeSet = getMenuSet(activeSetId);
  const manual = activeSet ? manualChanges(activeSet, week, swaps) : 0;

  let label = "ใช้ชุดนี้";
  let note: string | null =
    manual > 0 ? `มื้อที่แก้เอง ${manual} มื้อ จะเปลี่ยนตามชุดนี้ (ย้อนกลับได้)` : null;
  if (active) {
    label = manual > 0 ? "กลับเป็นเมนูชุด" : "กำลังใช้";
    note =
      manual > 0 ? `มื้อที่แก้เอง ${manual} มื้อ จะกลับเป็นเมนูชุด` : null;
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="gap-0">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SheetHeader className="flex-row items-start gap-3">
            <span
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-muted text-3xl"
            >
              {set.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <SheetTitle className="text-lg">{set.name}</SheetTitle>
                <TierBadge tier={tier} />
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                {summary.recipes.length} เมนู
              </p>
              <SheetDescription className="mt-1">{set.tagline}</SheetDescription>
            </div>
          </SheetHeader>

          <div className="px-4 pb-4">
            <div className="grid grid-cols-3 gap-2">
              <Stat value={baht(summary.weeklyCost)} label="ต่อสัปดาห์" />
              <Stat value={`${summary.avgProtein} g`} label="โปรตีน/วัน" />
              <Stat value={summary.avgKcal.toLocaleString("en-US")} label="kcal/วัน" />
            </div>

            <Section
              title="เมนูในชุด"
              action={`${week.reduce((n, d) => n + d.meals.length, 0)} มื้อ`}
              className="mt-6"
            >
              {summary.recipes.map((use) => {
                const recipe = getRecipe(use.recipeId);
                if (!recipe) return null;
                return (
                  <Collapsible
                    key={use.recipeId}
                    className="border-b border-border py-3"
                  >
                    <CollapsibleTrigger className="group/recipe flex w-full items-start gap-3 rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <span aria-hidden="true" className="text-xl">
                        {recipe.emoji}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="min-w-0 text-base font-medium text-foreground">
                            {recipe.name}
                          </span>
                          {fresh.has(use.recipeId) && (
                            <Badge variant="info">ใหม่</Badge>
                          )}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {MEAL_SLOT_LABEL[use.slot]} ·{" "}
                          {use.days.map((d) => DAY_SHORT[d]).join(" ")}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                        ×{use.count}
                      </span>
                      <ChevronDown className="mt-1 size-4 shrink-0 text-icon transition-transform duration-fast ease-smooth-out group-data-[state=open]/recipe:rotate-180" />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="mt-3 flex flex-col gap-3 pl-9">
                        <RecipeDetails recipe={recipe} />
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </Section>

            <FoldRow
              title="ของที่ต้องซื้อ"
              meta={`${weekly.length} อย่าง · ${baht(summary.weeklyCost)}`}
              className="mt-4"
            >
              {weekly.map((item) => (
                <ShopLine key={item.name} item={item} />
              ))}
              {longLasting.length > 0 && (
                <>
                  <h3 className="pt-3 pb-1 text-xs font-medium text-muted-foreground tabular-nums">
                    ของใช้นาน ซื้อทีเดียว {baht(oneTime)}
                  </h3>
                  {longLasting.map((item) => (
                    <ShopLine key={item.name} item={item} />
                  ))}
                </>
              )}
            </FoldRow>

            <FoldRow title="ดูเมนูรายวัน" meta="7 วัน">
              <div className="flex flex-col gap-4">
                {days.map((day) => (
                  <div key={day.key}>
                    <h3 className="text-sm font-medium text-foreground">
                      วัน{day.label} · {dayTypeInfo(day.type).label}
                    </h3>
                    <ul className="mt-1">
                      {day.meals.map((m, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 py-1 text-sm"
                        >
                          <span className="w-11 shrink-0 text-muted-foreground tabular-nums">
                            {m.time}
                          </span>
                          <span aria-hidden="true">{m.emoji}</span>
                          <span className="min-w-0 flex-1">{m.menu}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </FoldRow>
          </div>
        </div>

        <SheetFooter className="border-t border-border">
          <Button
            size="lg"
            className="w-full"
            disabled={active && manual === 0}
            onClick={onApply}
          >
            {active && manual === 0 && <Check data-icon="inline-start" />}
            {label}
          </Button>
          {note && (
            <p className="text-center text-xs text-muted-foreground tabular-nums">
              {note}
            </p>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
