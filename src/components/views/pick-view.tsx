"use client";

import * as React from "react";
import {
  AlertTriangle,
  BasketShopping,
  Check,
  CheckCircle,
  ChevronDown,
  CloseCircle,
  Dumbbell,
  Eraser,
  Flame,
  Grid,
  Magnifier,
  Minus,
  Plus,
  Shuffle,
  Target,
} from "reicon-react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { profile, recipes, week } from "@/data";
import { MEAL_SLOT_LABEL, type MealSlot, type Recipe } from "@/data/types";
import { addonMacros, dayAddons } from "@/lib/addons";
import { EMPTY_MEAL, getRecipe, isEmptyMeal, resolveDay } from "@/lib/meals";
import { recipeMacros, sumMacros } from "@/lib/nutrition";
import {
  pickGuide,
  placeRecipe,
  planReport,
  rearrangeSlot,
  removalPos,
  replaceOptions,
  slotSummaries,
  type RecipeHint,
} from "@/lib/planner";
import { RECIPE_FILTERS } from "@/lib/recipe-filter";
import { searchRecipes, sortRecipes, RECIPE_SORT_LABEL, type RecipeSort } from "@/lib/recipe-browse";
import { useAppStore } from "@/lib/store";
import { effectiveProfile } from "@/lib/tracking";
import { MAX_WEEKLY_REPEATS } from "@/lib/variety";
import { cn } from "@/lib/utils";
import { RecipeDetails } from "@/components/recipe-details";
import { Chip, HintBadges } from "@/components/menu-chips";
import { IconTile, ProgressRing, SLOT_VISUAL, issueVisual } from "@/components/menu-visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SORT_CHOICES: RecipeSort[] = ["default", "protein", "kcal"];

/** การ์ดเมนูหนึ่งอย่าง: แตะเพื่อกางรายละเอียด · ปุ่ม +/− เพิ่มลดจำนวนมื้อในสัปดาห์ */
function RecipeCard({
  recipe,
  count,
  canAdd,
  replaceMode,
  addBlockedText,
  hints,
  usedDays,
  flash,
  onAdd,
  onRemove,
}: {
  recipe: Recipe;
  count: number;
  canAdd: boolean;
  /** มื้อชนิดนี้เต็มแล้ว กดแล้วเลือกว่าจะใส่แทนวันไหน */
  replaceMode: boolean;
  addBlockedText: string | null;
  hints: RecipeHint[];
  usedDays: string[];
  flash: boolean;
  onAdd: () => void;
  onRemove: () => void;
}) {
  const m = recipeMacros(recipe);
  const selected = count > 0;
  return (
    <Collapsible
      className={cn(
        "rounded-xl border p-3 transition-[background-color,border-color,box-shadow] duration-slow ease-smooth-out",
        selected ? "border-primary/40 bg-accent/60" : "border-border bg-background",
        flash && "ring-2 ring-primary/50"
      )}
    >
      <CollapsibleTrigger className="group/card flex w-full items-start gap-3 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span
          aria-hidden="true"
          className={cn(
            "relative flex size-10 shrink-0 items-center justify-center rounded-xl text-xl",
            selected ? "bg-background" : "bg-muted"
          )}
        >
          {recipe.emoji}
          {selected && (
            <span className="absolute -top-1 -right-1 flex size-4.5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background">
              <Check className="size-3" />
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-foreground">{recipe.name}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
            <span className="flex items-center gap-1">
              <Flame className="size-3.5" />
              {m.kcal} kcal
            </span>
            <span className="flex items-center gap-1">
              <Dumbbell className="size-3.5" />
              โปรตีน {m.protein} g
            </span>
          </span>
        </span>
        <ChevronDown className="mt-1 size-4 shrink-0 text-icon transition-transform duration-fast ease-smooth-out group-data-[state=open]/card:rotate-180" />
      </CollapsibleTrigger>

      <div className="mt-2 flex items-end justify-between gap-3 pl-13">
        <div className="min-w-0 flex-1">
          {usedDays.length > 0 && (
            <p className="text-xs text-primary">อยู่ในแผน: {usedDays.join(" · ")}</p>
          )}
          <HintBadges hints={hints} />
          {addBlockedText && (
            <p className="mt-1 text-xs text-muted-foreground">{addBlockedText}</p>
          )}
        </div>
        {selected ? (
          <div className="flex shrink-0 items-center gap-1 rounded-full border border-border bg-background p-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={onRemove}
              aria-label={`ลด${recipe.name} 1 มื้อ`}
            >
              <Minus />
            </Button>
            <span className="w-5 text-center text-sm font-semibold tabular-nums" aria-live="polite">
              {count}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={onAdd}
              disabled={!canAdd}
              aria-label={`เพิ่ม${recipe.name}อีก 1 มื้อ`}
            >
              <Plus />
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            className="shrink-0 rounded-full"
            onClick={onAdd}
            disabled={!canAdd}
            aria-label={`เลือก${recipe.name}`}
          >
            <Plus data-icon="inline-start" />
            {replaceMode ? "ใส่แทน" : "เลือก"}
          </Button>
        )}
      </div>

      <CollapsibleContent>
        <div className="mt-3 flex flex-col gap-3 border-t border-border pt-3">
          <RecipeDetails recipe={recipe} />
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

/**
 * แท็บ "เลือกเมนู": ตะกร้าเมนูของสัปดาห์ เลือกจากคลังทีละชนิดมื้อ
 * กด + แล้วแอปวางลงวันที่เหมาะที่สุดให้ · มีตัวกรองตามสิ่งที่แผนยังขาดและป้ายบนการ์ด
 */
export function PickView({ onGoWeek }: { onGoWeek: () => void }) {
  const swaps = useAppStore((s) => s.swaps);
  const addons = useAppStore((s) => s.addons);
  const log = useAppStore((s) => s.log);
  const profileOverride = useAppStore((s) => s.profileOverride);
  const chooseMeal = useAppStore((s) => s.chooseMeal);
  const restoreMeal = useAppStore((s) => s.restoreMeal);
  const replaceSwaps = useAppStore((s) => s.replaceSwaps);

  const eff = React.useMemo(
    () => effectiveProfile(profile, profileOverride, log),
    [profileOverride, log]
  );
  const summaries = React.useMemo(() => slotSummaries(week, swaps), [swaps]);
  const guide = React.useMemo(() => pickGuide(week, swaps, addons, eff), [swaps, addons, eff]);
  const report = React.useMemo(() => planReport(week, swaps, addons, eff), [swaps, addons, eff]);

  const [slot, setSlot] = React.useState<MealSlot>(
    () => summaries.find((s) => s.filled < s.capacity)?.slot ?? "lunch"
  );
  const [filterId, setFilterId] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<RecipeSort>("default");
  const [flashId, setFlashId] = React.useState<string | null>(null);
  const [replacing, setReplacing] = React.useState<Recipe | null>(null);
  const [replaceOpen, setReplaceOpen] = React.useState(false);
  const flashTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
  }, []);

  const summary = summaries.find((s) => s.slot === slot) ?? summaries[0];
  const full = summary.filled >= summary.capacity;
  const totalFilled = summaries.reduce((n, s) => n + s.filled, 0);
  const totalCapacity = summaries.reduce((n, s) => n + s.capacity, 0);

  const smart = guide.filters.find((f) => f.id === filterId);
  const general = RECIPE_FILTERS.find((f) => f.id === filterId);
  const matcher = smart?.match ?? general?.match ?? (() => true);

  const inSlot = recipes.filter((r) => r.slot === slot);
  const visible = sortRecipes(searchRecipes(inSlot.filter(matcher), query), sort);
  const chosen = visible.filter((r) => (summary.counts.get(r.id) ?? 0) > 0);
  const others = visible.filter((r) => (summary.counts.get(r.id) ?? 0) === 0);

  // วันที่เมนูนี้อยู่ในแผน (ชื่อย่อ)
  const usedDays = (id: string) =>
    week.flatMap((d) => {
      const r = resolveDay(d, swaps);
      return r.meals.some((m) => m.recipeId === id) ? [d.label] : [];
    });

  const pickSmart = (id: string) => {
    if (filterId === id) {
      setFilterId(null);
      return;
    }
    const f = guide.filters.find((x) => x.id === id);
    if (f?.slot) {
      setSlot(f.slot);
      setFilterId(null);
      return;
    }
    setFilterId(id);
    // มื้อนี้ไม่มีเมนูที่ตรง → ไปมื้อแรกที่มี
    if (f && !recipes.some((r) => r.slot === slot && f.match(r))) {
      const next = summaries.find((s) => recipes.some((r) => r.slot === s.slot && f.match(r)));
      if (next) setSlot(next.slot);
    }
  };

  const flash = (id: string) => {
    setFlashId(id);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlashId(null), 900);
  };

  const add = (recipe: Recipe) => {
    const pos = placeRecipe(week, swaps, addons, eff, recipe.id);
    if (!pos) {
      // มื้อเต็มแล้ว → ให้เลือกว่าจะใส่แทนวันไหน
      setReplacing(recipe);
      setReplaceOpen(true);
      return;
    }
    const previous = chooseMeal(pos.day, pos.index, recipe.id);
    flash(recipe.id);
    const plan = week.find((d) => d.key === pos.day)!;
    const next = { ...swaps, [`${pos.day}:${pos.index}`]: recipe.id };
    const dayProtein = Math.round(
      sumMacros([
        ...resolveDay(plan, next).meals.map((m) => m.macros),
        ...dayAddons(addons, pos.day).map(addonMacros),
      ]).protein
    );
    toast.success(`ใส่ “${recipe.name}” ไว้วัน${plan.label}แล้ว`, {
      description: `${MEAL_SLOT_LABEL[recipe.slot]} ${summary.filled + 1}/${summary.capacity} · โปรตีนวัน${plan.label} ${dayProtein} g`,
      duration: 6000,
      action: { label: "ย้อนกลับ", onClick: () => restoreMeal(pos.day, pos.index, previous) },
    });
  };

  const replaceAt = (recipe: Recipe, day: string, index: number) => {
    const plan = week.find((d) => d.key === day)!;
    const previous = chooseMeal(plan.key, index, recipe.id);
    setReplaceOpen(false);
    flash(recipe.id);
    const old = previous ? getRecipe(previous)?.name : undefined;
    toast.success(`ใส่ “${recipe.name}” แทนวัน${plan.label}แล้ว`, {
      description: old ? `เอา “${old}” ออก` : undefined,
      duration: 8000,
      action: { label: "ย้อนกลับ", onClick: () => restoreMeal(plan.key, index, previous) },
    });
  };

  const remove = (recipe: Recipe) => {
    const pos = removalPos(week, swaps, recipe.id);
    if (!pos) return;
    const previous = chooseMeal(pos.day, pos.index, EMPTY_MEAL);
    const label = week.find((d) => d.key === pos.day)?.label ?? "";
    toast(`เอา “${recipe.name}” ออกจากวัน${label}แล้ว`, {
      description: `${MEAL_SLOT_LABEL[recipe.slot]}ว่าง ${summary.capacity - summary.filled + 1} มื้อ`,
      duration: 6000,
      action: { label: "ย้อนกลับ", onClick: () => restoreMeal(pos.day, pos.index, previous) },
    });
  };

  const rearrange = () => {
    const previous = replaceSwaps(rearrangeSlot(week, swaps, addons, eff, slot));
    toast.success(`จัดวัน${MEAL_SLOT_LABEL[slot]}ใหม่แล้ว`, {
      duration: 8000,
      action: { label: "ย้อนกลับ", onClick: () => replaceSwaps(previous) },
    });
  };

  const clearSlot = () => {
    const next = { ...swaps };
    week.forEach((d) =>
      d.meals.forEach((dm, i) => {
        if (dm.slot === slot) next[`${d.key}:${i}`] = EMPTY_MEAL;
      })
    );
    const previous = replaceSwaps(next);
    toast(`ล้าง${MEAL_SLOT_LABEL[slot]}แล้ว เลือกใหม่ได้เลย`, {
      duration: 8000,
      action: { label: "ย้อนกลับ", onClick: () => replaceSwaps(previous) },
    });
  };

  const renderCard = (r: Recipe) => {
    const count = summary.counts.get(r.id) ?? 0;
    const atMax = count >= MAX_WEEKLY_REPEATS;
    const blocked = atMax ? `ครบ ${MAX_WEEKLY_REPEATS} มื้อแล้ว` : null;
    return (
      <li key={r.id}>
        <RecipeCard
          recipe={r}
          count={count}
          canAdd={!atMax}
          replaceMode={full}
          addBlockedText={blocked}
          hints={guide.hints(r)}
          usedDays={usedDays(r.id)}
          flash={flashId === r.id}
          onAdd={() => add(r)}
          onRemove={() => remove(r)}
        />
      </li>
    );
  };

  return (
    <>
      {/* ชนิดมื้อ — แต่ละอันบอกว่าเลือกแล้วกี่มื้อ */}
      <div
        role="tablist"
        aria-label="ชนิดมื้อ"
        className="-mx-4 mt-1 flex gap-2 overflow-x-auto px-4 pt-1 pb-1 [scrollbar-width:none]"
      >
        {summaries.map((s) => {
          const active = s.slot === slot;
          const done = s.filled >= s.capacity;
          const v = SLOT_VISUAL[s.slot];
          return (
            <button
              key={s.slot}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`${MEAL_SLOT_LABEL[s.slot]} เลือกแล้ว ${s.filled} จาก ${s.capacity}`}
              onClick={() => {
                setSlot(s.slot);
                if (smart?.slot) setFilterId(null);
              }}
              className={cn(
                "relative flex w-[4.5rem] shrink-0 flex-col items-center gap-1 rounded-2xl border px-1.5 pt-2 pb-1.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-accent"
              )}
            >
              {!done && (
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-warning-foreground ring-2 ring-background" />
              )}
              <IconTile
                icon={v.icon}
                tone={v.tone}
                size="sm"
                className={active ? "bg-primary-foreground/20 text-primary-foreground" : undefined}
              />
              <span className="text-xs font-medium whitespace-nowrap">{v.short}</span>
              <span className="flex w-full gap-0.5 px-1" aria-hidden="true">
                {Array.from({ length: s.capacity }, (_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1 flex-1 rounded-full",
                      i < s.filled
                        ? active
                          ? "bg-primary-foreground"
                          : "bg-chart-1"
                        : active
                          ? "bg-primary-foreground/30"
                          : "bg-secondary"
                    )}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {/* หัวมื้อ + ความคืบหน้า */}
      <div className="mt-4 rounded-2xl bg-muted p-4">
        <div className="flex items-center gap-3">
          <IconTile icon={SLOT_VISUAL[slot].icon} tone={SLOT_VISUAL[slot].tone} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-foreground">{MEAL_SLOT_LABEL[slot]}</h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              เลือกแล้ว <span className="font-semibold text-foreground">{summary.filled}</span> จาก {summary.capacity} มื้อ
            </p>
          </div>
          {full && (
            <Badge variant="green">
              <Check className="size-3" />
              ครบ
            </Badge>
          )}
        </div>
        <div
          role="progressbar"
          aria-label={`${MEAL_SLOT_LABEL[slot]}เลือกแล้ว`}
          aria-valuemin={0}
          aria-valuemax={summary.capacity}
          aria-valuenow={summary.filled}
          className="mt-3 flex gap-1"
        >
          {Array.from({ length: summary.capacity }, (_, i) => (
            <span
              key={i}
              className={cn(
                "h-2 flex-1 rounded-full transition-colors duration-slow",
                i < summary.filled ? (full ? "bg-success-foreground" : "bg-chart-1") : "bg-background"
              )}
            />
          ))}
        </div>
        <p className="mt-2.5 text-xs text-muted-foreground">
          {full
            ? "ครบแล้ว อยากกินอะไร กด “ใส่แทน” แล้วเลือกวัน"
            : `อีก ${summary.capacity - summary.filled} มื้อ กด + แล้วเดี๋ยวจัดลงวันให้ เมนูซ้ำได้ไม่เกิน ${MAX_WEEKLY_REPEATS} มื้อ`}
        </p>
        <div className="mt-3 flex gap-2">
          <Button variant="outline" className="bg-background" onClick={rearrange} disabled={summary.filled < 2}>
            <Shuffle data-icon="inline-start" />
            จัดวันใหม่
          </Button>
          <Button variant="ghost" onClick={clearSlot} disabled={summary.filled === 0}>
            <Eraser data-icon="inline-start" />
            ล้างมื้อนี้
          </Button>
        </div>
      </div>

      {/* ค้นหา + ตัวกรอง */}
      <div className="mt-4 flex flex-col gap-3">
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

        {guide.filters.length > 0 && (
          <div>
            <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Target className="size-3.5" />
              ยังขาดอะไร
            </p>
            <div
              role="group"
              aria-label="ตัวกรองตามสิ่งที่ยังขาด"
              className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]"
            >
              {guide.filters.map((f) => (
                <Chip
                  key={f.id}
                  label={f.label}
                  tone="need"
                  icon={issueVisual(f.id).icon}
                  active={filterId === f.id}
                  onClick={() => pickSmart(f.id)}
                />
              ))}
            </div>
          </div>
        )}

        <div
          role="group"
          aria-label="ตัวกรองเมนู"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]"
        >
          <Chip label="ทั้งหมด" active={filterId === null} onClick={() => setFilterId(null)} />
          {RECIPE_FILTERS.filter((f) => inSlot.some(f.match)).map((f) => (
            <Chip
              key={f.id}
              label={f.label}
              active={filterId === f.id}
              onClick={() => setFilterId(filterId === f.id ? null : f.id)}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground tabular-nums">{visible.length} เมนู</p>
          <Select value={sort} onValueChange={(v) => setSort(v as RecipeSort)}>
            <SelectTrigger size="sm" aria-label="เรียงเมนู">
              <span className="text-muted-foreground">เรียง</span>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {SORT_CHOICES.map((s) => (
                <SelectItem key={s} value={s}>
                  {RECIPE_SORT_LABEL[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty className="mt-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Magnifier />
            </EmptyMedia>
            <EmptyTitle>{query ? `ไม่เจอ “${query}”` : "มื้อนี้ไม่มีเมนูแบบนี้"}</EmptyTitle>
            <EmptyDescription>ลองเปลี่ยนมื้อด้านบน หรือล้างตัวกรองดู</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("");
                setFilterId(null);
              }}
            >
              ล้างทั้งหมด
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          {chosen.length > 0 && (
            <section className="mt-5">
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <BasketShopping className="size-4 text-primary" />
                ในตะกร้า <span className="font-normal text-muted-foreground">({chosen.length} เมนู)</span>
              </h3>
              <ul className="flex flex-col gap-2">{chosen.map(renderCard)}</ul>
            </section>
          )}
          {others.length > 0 && (
            <section className="mt-5">
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <Grid className="size-4 text-icon" />
                เมนูอื่น <span className="font-normal text-muted-foreground">({others.length} เมนู)</span>
              </h3>
              <ul className="flex flex-col gap-2">{others.map(renderCard)}</ul>
            </section>
          )}
        </>
      )}

      {/* มื้อเต็ม: เลือกว่าจะใส่แทนวันไหน */}
      <Sheet open={replaceOpen} onOpenChange={setReplaceOpen}>
        <SheetContent side="bottom" className="gap-0">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <SheetHeader>
              <SheetTitle>ใส่แทนวันไหน?</SheetTitle>
              <SheetDescription>
                {replacing
                  ? `จะกิน “${replacing.name}” วันไหนดี`
                  : ""}
              </SheetDescription>
            </SheetHeader>
            <ul className="flex flex-col gap-px px-4 pb-4">
              {replacing &&
                replaceOptions(week, swaps, addons, eff, replacing.id).map((o) => {
                  const plan = week.find((d) => d.key === o.day)!;
                  const cur = isEmptyMeal(o.currentId) ? undefined : getRecipe(o.currentId);
                  const cm = cur ? recipeMacros(cur) : null;
                  return (
                    <li key={`${o.day}:${o.index}`}>
                      <button
                        type="button"
                        onClick={() => replaceAt(replacing, o.day, o.index)}
                        className="flex w-full items-start gap-3 rounded-md px-1 py-2.5 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="w-16 shrink-0 text-sm font-medium text-foreground">
                          {plan.label}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm text-foreground">
                            {cur ? `แทน ${cur.name}` : "ยังว่าง"}
                          </span>
                          {cm && (
                            <span className="block text-xs text-muted-foreground tabular-nums">
                              {cm.kcal} kcal · โปรตีน {cm.protein} g
                            </span>
                          )}
                          {o.best && (
                            <span className="mt-1 flex">
                              <Badge variant="green">แนะนำ</Badge>
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>
        </SheetContent>
      </Sheet>

      {/* เว้นที่ให้แถบสรุปด้านล่าง */}
      <div aria-hidden="true" className="h-20" />

      {/* แถบสรุปทั้งสัปดาห์ ลอยเหนือเมนูล่าง — ใช้ portal เพราะกล่องแอนิเมชันของหน้าทำให้ fixed ไม่ยึดจอ */}
      {typeof document !== "undefined" &&
        createPortal(
      <div className="fixed inset-x-0 bottom-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom))] z-20 mx-auto w-full max-w-md px-4 pb-2">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-background/95 py-2 pr-2 pl-2.5 shadow-lg backdrop-blur">
          <ProgressRing
            value={totalFilled / totalCapacity}
            done={report.issueCount === 0}
            size={40}
            stroke={4}
            label={`เลือกแล้ว ${totalFilled} จาก ${totalCapacity} มื้อ`}
          >
            {report.issueCount === 0 ? (
              <Check className="size-4 text-success-foreground" />
            ) : (
              <BasketShopping className="size-4 text-primary" />
            )}
          </ProgressRing>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-foreground tabular-nums">
              เลือกแล้ว {totalFilled}/{totalCapacity} มื้อ
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              {report.issueCount === 0 ? (
                <>
                  <CheckCircle className="size-3.5 text-success-foreground" />
                  ลงตัวแล้ว
                </>
              ) : (
                <>
                  <AlertTriangle className="size-3.5 text-warning-foreground" />
                  ปรับอีก {report.issueCount} เรื่อง
                </>
              )}
            </span>
          </span>
          <Button onClick={onGoWeek}>
            ดูแผน
          </Button>
        </div>
      </div>,
          document.body
        )}
    </>
  );
}
