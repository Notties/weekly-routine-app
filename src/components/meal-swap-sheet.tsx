"use client";

import * as React from "react";
import { ChevronDown, CloseCircle, Dumbbell, Flame, Magnifier } from "reicon-react";
import { toast } from "sonner";
import { profile, week } from "@/data";
import type { DayKey } from "@/data/types";
import { addonMacros, dayAddons } from "@/lib/addons";
import { getRecipe, isEmptyMeal, resolveDay } from "@/lib/meals";
import { minDayProtein } from "@/lib/menu-sets";
import { recipeMacros, sumMacros } from "@/lib/nutrition";
import { pickGuide } from "@/lib/planner";
import { RECIPE_FILTERS } from "@/lib/recipe-filter";
import { useAppStore } from "@/lib/store";
import { effectiveProfile } from "@/lib/tracking";
import { MAX_WEEKLY_REPEATS, slotRepeat, swapOptions, type RepeatSide } from "@/lib/variety";
import { cn } from "@/lib/utils";
import { Chip, HintBadges } from "@/components/menu-chips";
import { issueVisual } from "@/components/menu-visuals";
import { RecipeDetails } from "@/components/recipe-details";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

/** ป้ายเมนูที่ซ้ำกับมื้อเดียวกันของวันข้าง ๆ */
function RepeatBadge({ side }: { side: NonNullable<RepeatSide> }) {
  return (
    <Badge variant="secondary">
      {side === "yesterday" ? "ซ้ำกับเมื่อวาน" : "ซ้ำกับพรุ่งนี้"}
    </Badge>
  );
}

/**
 * แผ่นเปลี่ยนเมนูของมื้อเดียว — ใช้ตัวเดียวกันทั้งหน้ารูทีนและแท็บอาหาร
 * เห็นเมนูตอนนี้ (กางวิธีทำได้) กับทุกเมนูของมื้อชนิดนั้น พร้อมป้ายซ้ำวันติดกันและป้ายโปรตีน
 * แตะเมนูแล้วเปลี่ยนทันที ปิดแผ่น และขึ้น toast ให้ย้อนกลับได้
 */
export function MealSwapSheet({
  open,
  onOpenChange,
  day,
  index,
  isToday,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  day: DayKey;
  /** ตำแหน่งของมื้อใน day.meals */
  index: number;
  isToday: boolean;
}) {
  const liveSwaps = useAppStore((s) => s.swaps);
  const allAddons = useAppStore((s) => s.addons);
  const log = useAppStore((s) => s.log);
  const profileOverride = useAppStore((s) => s.profileOverride);
  const chooseMeal = useAppStore((s) => s.chooseMeal);
  const restoreMeal = useAppStore((s) => s.restoreMeal);

  // ตอนแผ่นกำลังเลื่อนปิดหลังเลือกเมนู ให้แสดงเนื้อหาเดิมไว้ ไม่กระโดดเป็นเมนูใหม่
  const [shownSwaps, setShownSwaps] = React.useState(liveSwaps);
  if (open && shownSwaps !== liveSwaps) setShownSwaps(liveSwaps);
  const swaps = open ? liveSwaps : shownSwaps;

  // คำค้นกับตัวกรอง — ล้างทุกครั้งที่เปิดแผ่นใหม่
  const [query, setQuery] = React.useState("");
  const [filterId, setFilterId] = React.useState<string | null>(null);
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setFilterId(null);
    }
  }

  const plan = week.find((d) => d.key === day);
  const resolved = plan ? resolveDay(plan, swaps) : null;
  const meal = resolved?.meals[index];
  const current = meal ? getRecipe(meal.recipeId) : undefined;
  const empty = !!meal && isEmptyMeal(meal.recipeId);
  if (!plan || !resolved || !meal || (!current && !empty)) return null;

  const dayName = `วัน${plan.label}`;
  // "วันนี้" เมื่อดูวันนี้อยู่ ไม่งั้นใช้ชื่อวันที่เลือก
  const whichDay = isToday ? "วันนี้" : dayName;
  const eff = effectiveProfile(profile, profileOverride, log);
  const minProtein = minDayProtein(eff);
  // ของเติมของวันนั้นนับรวมในโปรตีนของวันด้วย
  const addonProtein = dayAddons(allAddons, day).reduce(
    (n, a) => n + addonMacros(a).protein,
    0
  );
  const dayProtein = Math.round(
    sumMacros(resolved.meals.map((m) => m.macros)).protein + addonProtein
  );
  const options = swapOptions(
    week,
    swaps,
    day,
    index,
    minProtein - addonProtein
  );
  // ตัวกรอง "ยังขาด" + ป้ายบนเมนู ใช้ชุดเดียวกับแท็บเลือกเมนู (เฉพาะอันที่มีเมนูของมื้อนี้ตรง)
  const guide = pickGuide(week, swaps, allAddons, eff);
  const smartFilters = guide.filters.filter(
    (f) => !f.slot && options.some((o) => f.match(o.recipe))
  );
  const generalFilters = RECIPE_FILTERS.filter(
    (f) => options.some((o) => f.match(o.recipe)) && !options.every((o) => f.match(o.recipe))
  );
  const matcher =
    smartFilters.find((f) => f.id === filterId)?.match ??
    generalFilters.find((f) => f.id === filterId)?.match ??
    (() => true);
  const q = query.trim();
  const shown = options.filter(
    (o) =>
      matcher(o.recipe) &&
      (!q || o.recipe.name.includes(q) || o.recipe.ingredients.some((i) => i.name.includes(q)))
  );
  // เมนูตอนนี้ก็อาจซ้ำวันข้าง ๆ (เช่น แผนเก่าที่บันทึกไว้) — บอกในกล่องด้วย
  const currentRepeat = slotRepeat(week, swaps, day, index);

  const choose = (recipeId: string, recipeName: string) => {
    const previous = chooseMeal(day, index, recipeId);
    onOpenChange(false);
    const verb = empty ? `ใส่ “${recipeName}” เป็น${meal.name}${dayName}แล้ว` : `เปลี่ยน${meal.name}${dayName}เป็น “${recipeName}” แล้ว`;
    toast.success(verb, {
      duration: 10000,
      action: {
        label: "ย้อนกลับ",
        onClick: () => restoreMeal(day, index, previous),
      },
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="gap-0">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {meal.name} · {dayName}
            </SheetTitle>
            <SheetDescription className="tabular-nums">
              โปรตีน{whichDay} {dayProtein}/{minProtein} g
            </SheetDescription>
          </SheetHeader>

          <div className="px-4 pb-4">
            {/* เมนูตอนนี้ — กางวัตถุดิบกับวิธีทำได้ในแผ่น */}
            {!current ? (
              <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
                มื้อนี้ยังว่าง เลือกจากด้านล่างได้เลย
              </p>
            ) : (
            <Collapsible
              key={`${day}:${index}:${current.id}`}
              className="rounded-lg bg-muted p-3"
            >
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="text-2xl">
                  {current.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">
                    {current.name}
                  </span>
                  <span className="block text-xs text-muted-foreground tabular-nums">
                    {meal.macros.kcal} kcal · โปรตีน {meal.macros.protein} g
                  </span>
                  {currentRepeat && (
                    <span className="mt-1 flex">
                      <RepeatBadge side={currentRepeat} />
                    </span>
                  )}
                </span>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="group/how shrink-0"
                  >
                    วิธีทำ
                    <ChevronDown
                      data-icon="inline-end"
                      className="transition-transform duration-fast ease-smooth-out group-data-[state=open]/how:rotate-180"
                    />
                  </Button>
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent>
                <div className="mt-3 flex flex-col gap-3">
                  <RecipeDetails recipe={current} />
                </div>
              </CollapsibleContent>
            </Collapsible>
            )}

            <div className="mt-5 mb-1 flex items-baseline justify-between px-1">
              <h3 className="text-sm font-semibold text-foreground">
                {current ? "เปลี่ยนเป็น" : "เลือกเมนู"}
              </h3>
              <span className="text-xs text-muted-foreground tabular-nums">
                {shown.length} เมนู
              </span>
            </div>

            {options.length > 6 && (
              <div className="mt-2 flex flex-col gap-2">
                <InputGroup>
                  <InputGroupInput
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="ค้นหา เช่น ปลา ไข่ อกไก่"
                    aria-label="ค้นหาเมนูหรือวัตถุดิบ"
                    className="[&::-webkit-search-cancel-button]:appearance-none"
                  />
                  <InputGroupAddon>
                    <Magnifier />
                  </InputGroupAddon>
                  {query && (
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton size="icon-xs" aria-label="ล้างคำค้น" onClick={() => setQuery("")}>
                        <CloseCircle />
                      </InputGroupButton>
                    </InputGroupAddon>
                  )}
                </InputGroup>
                <div
                  role="group"
                  aria-label="ตัวกรองเมนู"
                  className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]"
                >
                  <Chip label="ทั้งหมด" active={filterId === null} onClick={() => setFilterId(null)} />
                  {smartFilters.map((f) => (
                    <Chip
                      key={f.id}
                      label={f.label}
                      tone="need"
                      icon={issueVisual(f.id).icon}
                      active={filterId === f.id}
                      onClick={() => setFilterId(filterId === f.id ? null : f.id)}
                    />
                  ))}
                  {generalFilters.map((f) => (
                    <Chip
                      key={f.id}
                      label={f.label}
                      active={filterId === f.id}
                      onClick={() => setFilterId(filterId === f.id ? null : f.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {options.length === 0 ? (
              <p className="px-1 py-3 text-sm text-muted-foreground">
                ยังไม่มีเมนูอื่นของมื้อนี้
              </p>
            ) : shown.length === 0 ? (
              <div className="px-1 py-6 text-center">
                <p className="text-sm text-muted-foreground">
                  {q ? `ไม่เจอ “${q}” ในมื้อนี้` : "ไม่มีเมนูแบบนี้ในมื้อนี้"}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    setQuery("");
                    setFilterId(null);
                  }}
                >
                  ล้างทั้งหมด
                </Button>
              </div>
            ) : (
              <ul className="mt-1 flex flex-col gap-px">
                {shown.map(({ recipe, repeat, weekCount, lowProtein }) => {
                  const m = recipeMacros(recipe);
                  const overused = weekCount >= MAX_WEEKLY_REPEATS;
                  const dim = !!repeat || overused;
                  const hints = guide.hints(recipe);
                  return (
                    <li key={recipe.id}>
                      <button
                        type="button"
                        onClick={() => choose(recipe.id, recipe.name)}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-md px-1 py-2.5 text-left outline-none",
                          "transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-xl",
                            dim && "opacity-50"
                          )}
                        >
                          {recipe.emoji}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              "block text-sm font-medium",
                              dim ? "text-muted-foreground" : "text-foreground"
                            )}
                          >
                            {recipe.name}
                          </span>
                          <span className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
                            <span className="flex items-center gap-1">
                              <Flame className="size-3.5" />
                              {m.kcal} kcal
                            </span>
                            <span className="flex items-center gap-1">
                              <Dumbbell className="size-3.5" />
                              โปรตีน {m.protein} g
                            </span>
                          </span>
                          <HintBadges hints={hints} className="mt-1" />
                          {(repeat || overused || lowProtein) && (
                            <span className="mt-1 flex flex-wrap gap-1">
                              {repeat && <RepeatBadge side={repeat} />}
                              {overused && (
                                <Badge variant="secondary">
                                  มีแล้ว {weekCount} มื้อ
                                </Badge>
                              )}
                              {lowProtein && (
                                <Badge variant="orange">
                                  โปรตีน{whichDay}จะไม่พอ
                                </Badge>
                              )}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
