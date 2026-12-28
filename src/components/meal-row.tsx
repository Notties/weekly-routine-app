"use client";

import {
  ArrowSwapHorizontal,
  Check,
  ChevronDown,
  Dumbbell,
  Flame,
  Plus,
  Sparkles,
} from "reicon-react";
import type { Meal } from "@/data/types";
import { isEmptyMeal } from "@/lib/meals";
import { portionLabel } from "@/lib/portion";
import { StepList } from "@/components/blocks";
import { SLOT_VISUAL } from "@/components/menu-visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

/** หัวเล็กของการ์ด: ไอคอนชนิดมื้อ + ชื่อมื้อ + เวลา */
function SlotLine({ meal }: { meal: Meal }) {
  const v = SLOT_VISUAL[meal.slot];
  return (
    <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
      <v.icon className="size-3.5" />
      {meal.name} · {meal.time}
    </span>
  );
}

/**
 * การ์ดมื้ออาหาร — วันนี้กดวงกลมเพื่อติ๊กว่ากินแล้ว
 * แตะการ์ดเพื่อกางวัตถุดิบ วิธีทำ และปุ่มเปลี่ยนเมนู
 */
export function MealRow({
  meal,
  onOpenSwap,
  done = false,
  onToggleDone,
  showDone = false,
}: {
  meal: Meal;
  onOpenSwap?: () => void;
  done?: boolean;
  onToggleDone?: () => void;
  showDone?: boolean;
}) {
  const { kcal, protein, carb, fat } = meal.macros;

  // มื้อที่ยังไม่ได้เลือกเมนู — แตะแล้วเปิดแผ่นเลือกเมนู
  if (isEmptyMeal(meal.recipeId)) {
    return (
      <button
        type="button"
        onClick={onOpenSwap}
        className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-border p-3 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted">
          <Plus className="size-5 text-icon" />
        </span>
        <span className="min-w-0 flex-1">
          <SlotLine meal={meal} />
          <span className="block text-sm text-muted-foreground">ยังไม่ได้เลือกเมนู</span>
        </span>
        <span className="shrink-0 text-sm font-medium text-primary">เลือก</span>
      </button>
    );
  }

  return (
    <Collapsible
      className={cn(
        "rounded-xl border bg-background transition-colors duration-slow",
        done ? "border-success-foreground/30 bg-success/30" : "border-border"
      )}
    >
      <div className={cn("flex items-center gap-3 p-3", showDone && "pl-1.5")}>
        {showDone && (
          <button
            type="button"
            role="checkbox"
            aria-checked={done}
            aria-label={`กินแล้ว: ${meal.menu}`}
            onClick={() => onToggleDone?.()}
            className="group/check -mr-1.5 flex size-10 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full border-2 transition-colors duration-fast",
                done
                  ? "border-success-foreground bg-success-foreground text-background"
                  : "border-border group-hover/check:border-success-foreground/60"
              )}
            >
              {done && <Check className="size-4" />}
            </span>
          </button>
        )}
        <CollapsibleTrigger className="group/meal flex min-w-0 flex-1 items-center gap-3 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span
            aria-hidden="true"
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-xl text-2xl",
              done ? "bg-background" : "bg-muted"
            )}
          >
            {meal.emoji}
          </span>
          <span className="min-w-0 flex-1">
            <SlotLine meal={meal} />
            <span
              className={cn(
                "block text-sm font-medium",
                done ? "text-muted-foreground" : "text-foreground"
              )}
            >
              {meal.menu}
            </span>
            <span className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
              <span className="flex items-center gap-1">
                <Flame className="size-3.5" />
                {kcal} kcal
              </span>
              <span className="flex items-center gap-1">
                <Dumbbell className="size-3.5" />
                {protein} g
              </span>
            </span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-icon transition-transform duration-fast ease-smooth-out group-data-[state=open]/meal:rotate-180" />
        </CollapsibleTrigger>
      </div>

      <CollapsibleContent>
        <div className="flex flex-col gap-3 border-t border-border p-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: "โปรตีน", value: protein },
              { label: "คาร์บ", value: carb },
              { label: "ไขมัน", value: fat },
            ].map((m) => (
              <div key={m.label} className="rounded-lg bg-muted px-2 py-1.5">
                <p className="text-xs text-muted-foreground">{m.label}</p>
                <p className="text-sm font-semibold text-foreground tabular-nums">{m.value} g</p>
              </div>
            ))}
          </div>

          {/* วัตถุดิบ + ปริมาณแบบหน่วยบ้าน ๆ ให้มือใหม่ชั่ง/นับตามได้ */}
          {meal.ingredients.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {meal.ingredients.map((ing) => (
                <Badge key={ing.name} variant="secondary" className="text-xs tabular-nums">
                  {ing.name}
                  <span className="font-semibold">{portionLabel(ing.name, ing.grams)}</span>
                </Badge>
              ))}
            </div>
          )}

          {meal.equipment && meal.equipment.length > 0 && (
            <p className="text-xs text-muted-foreground">ใช้ {meal.equipment.join(" · ")}</p>
          )}

          <StepList steps={meal.steps} />

          {meal.benefit && (
            <p className="flex gap-1.5 rounded-lg bg-muted p-2.5 text-xs text-muted-foreground">
              <Sparkles className="mt-0.5 size-3.5 shrink-0 text-icon" />
              <span>{meal.benefit}</span>
            </p>
          )}

          {onOpenSwap && (
            <Button variant="outline" size="sm" className="w-fit" onClick={onOpenSwap}>
              <ArrowSwapHorizontal data-icon="inline-start" />
              เปลี่ยนเมนู
            </Button>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
