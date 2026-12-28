"use client";

import * as React from "react";
import {
  ArrowSwapHorizontal,
  BasketShopping,
  CalendarCheck,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Flame,
  ForkKnife,
  Layers,
  Plus,
  Refresh,
  Wallet,
  X,
} from "reicon-react";
import { toast } from "sonner";
import { profile, week } from "@/data";
import { MEAL_SLOT_LABEL, type DayKey, type Macros } from "@/data/types";
import { dayAddons, getAddon } from "@/lib/addons";
import { baht } from "@/lib/format";
import { EMPTY_MEAL, getRecipe, isEmptyMeal, resolveDay } from "@/lib/meals";
import { planReport, type DayReport, type FixView, type Issue } from "@/lib/planner";
import { computeShoppingItems, shoppingTotals } from "@/lib/shopping";
import { useAppStore } from "@/lib/store";
import { effectiveProfile } from "@/lib/tracking";
import { weekUseCount } from "@/lib/variety";
import { cn } from "@/lib/utils";
import { useToday } from "@/hooks/use-today";
import { AddonRow, AddonSheet } from "@/components/addon-sheet";
import { dayTypeInfo } from "@/components/day-type-badge";
import { MealSwapSheet } from "@/components/meal-swap-sheet";
import {
  IconTile,
  ProgressRing,
  SLOT_VISUAL,
  SOURCE_VISUAL,
  issueVisual,
} from "@/components/menu-visuals";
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
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { MenuSetsView } from "@/components/views/menu-sets-view";

const fmt = (n: number) => n.toLocaleString("en-US");
const signed = (n: number) => (n > 0 ? `+${fmt(n)}` : fmt(n));

/** ผลของวิธีแก้ต่อวันนั้น เช่น "โปรตีน +18 g · +60 kcal" */
function effectText(d: Macros): string {
  const parts: string[] = [];
  if (d.protein !== 0) parts.push(`โปรตีน ${signed(d.protein)} g`);
  if (d.kcal !== 0) parts.push(`${signed(d.kcal)} kcal`);
  return parts.join(" · ");
}

const FIX_VERB: Record<FixView["kind"], { text: string; icon: typeof Plus }> = {
  swap: { text: "เปลี่ยน", icon: ArrowSwapHorizontal },
  addAddon: { text: "เติม", icon: Plus },
  removeAddon: { text: "เอาออก", icon: X },
};

/** การ์ดปัญหา: ไอคอนตามชนิด + ข้อความ + ปุ่มแก้ที่กดได้ทันที */
function IssueCard({ issue, onFix }: { issue: Issue; onFix: (f: FixView) => void }) {
  const v = issueVisual(issue.key);
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <div className="flex items-start gap-3">
        <IconTile icon={v.icon} tone={v.tone} />
        <p className="min-w-0 flex-1 pt-1 text-sm text-foreground">{issue.text}</p>
      </div>
      {issue.fixes.length > 0 ? (
        <div className="mt-2.5 flex flex-col gap-1.5 pl-11">
          {issue.fixes.map((f) => {
            const effect = effectText(f.delta);
            const verb = FIX_VERB[f.kind];
            const VerbIcon = verb.icon;
            return (
              <button
                key={`${f.kind}:${f.day}:${"index" in f ? f.index : ""}:${"recipeId" in f ? f.recipeId : f.addonId}`}
                type="button"
                onClick={() => onFix(f)}
                className="group/fix flex w-full items-center gap-2 rounded-lg bg-muted px-3 py-2 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">{f.label}</span>
                  {effect && (
                    <span className="block text-xs text-muted-foreground tabular-nums">{effect}</span>
                  )}
                </span>
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground transition-colors group-hover/fix:bg-primary-hover">
                  <VerbIcon className="size-3.5" />
                  {verb.text}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-1.5 pl-11 text-xs text-muted-foreground">
          ยังไม่มีทางแก้อัตโนมัติ ลองแตะมื้อด้านล่างแล้วเปลี่ยนเอง
        </p>
      )}
    </div>
  );
}

/** แถบเล็กเทียบค่ากับช่วงที่ควรเป็น */
function MiniMeter({
  icon: Icon,
  label,
  value,
  unit,
  min,
  max,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  unit: string;
  min: number;
  /** ไม่มี = ยิ่งมากยิ่งดี (ขอแค่ถึง min) */
  max?: number;
}) {
  const top = max ?? min;
  const pct = Math.min(100, Math.round((value / (top || 1)) * 100));
  const ok = value >= min && (max === undefined || value <= max);
  return (
    <div className="flex-1">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5" />
        <span>{label}</span>
        <span className={cn("ml-auto font-semibold tabular-nums", ok ? "text-foreground" : "text-tag-orange-foreground")}>
          {fmt(value)}
          <span className="font-normal text-muted-foreground"> {unit}</span>
        </span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-slow ease-smooth-out",
            ok ? "bg-success-foreground" : "bg-warning-foreground"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
        {max === undefined ? `เป้า ${fmt(min)} ขึ้นไป` : `เป้า ${fmt(min)}–${fmt(max)}`}
      </p>
    </div>
  );
}

function DayStatusIcon({ dr }: { dr: DayReport }) {
  if (dr.empty > 0) {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-border text-xs font-semibold text-muted-foreground tabular-nums">
        {dr.empty}
      </span>
    );
  }
  if (dr.issues.length === 0) {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
        <CheckCircle className="size-4.5" />
      </span>
    );
  }
  const v = issueVisual(dr.issues[0].key);
  return <IconTile icon={v.icon} tone={v.tone} className="rounded-full" />;
}

/**
 * แท็บ "สัปดาห์นี้": สรุปแผน 7 วัน สิ่งที่ควรปรับพร้อมปุ่มแก้ และรายวันที่แตะเปลี่ยนเมนูได้
 */
export function PlanView({ onGoPick }: { onGoPick?: () => void }) {
  const swaps = useAppStore((s) => s.swaps);
  const addons = useAppStore((s) => s.addons);
  const log = useAppStore((s) => s.log);
  const profileOverride = useAppStore((s) => s.profileOverride);
  const chooseMeal = useAppStore((s) => s.chooseMeal);
  const restoreMeal = useAppStore((s) => s.restoreMeal);
  const addAddon = useAppStore((s) => s.addAddon);
  const removeAddon = useAppStore((s) => s.removeAddon);
  const replaceSwaps = useAppStore((s) => s.replaceSwaps);
  const today = useToday();
  const [setsOpen, setSetsOpen] = React.useState(false);
  const [showAllIssues, setShowAllIssues] = React.useState(false);

  const [swapAt, setSwapAt] = React.useState<{ day: DayKey; index: number }>({ day: "mon", index: 0 });
  const [swapOpen, setSwapOpen] = React.useState(false);
  const [addonDay, setAddonDay] = React.useState<DayKey>("mon");
  const [addonOpen, setAddonOpen] = React.useState(false);

  const report = React.useMemo(
    () => planReport(week, swaps, addons, effectiveProfile(profile, profileOverride, log)),
    [swaps, addons, profileOverride, log]
  );
  const weeklyCost = React.useMemo(
    () => shoppingTotals(computeShoppingItems(week, swaps, addons)).weeklyTotal,
    [swaps, addons]
  );

  const applyFix = (f: FixView) => {
    const dayLabel = week.find((d) => d.key === f.day)?.label ?? "";
    if (f.kind === "swap") {
      const previous = chooseMeal(f.day, f.index, f.recipeId);
      toast.success(`${f.label}แล้ว`, {
        duration: 10000,
        action: { label: "ย้อนกลับ", onClick: () => restoreMeal(f.day, f.index, previous) },
      });
    } else if (f.kind === "addAddon") {
      addAddon(f.day, f.addonId);
      toast.success(`เติม${getAddon(f.addonId)?.name ?? ""} วัน${dayLabel}แล้ว`, {
        duration: 10000,
        action: { label: "ย้อนกลับ", onClick: () => removeAddon(f.day, f.addonId) },
      });
    } else {
      removeAddon(f.day, f.addonId);
      toast.success(`เอา${getAddon(f.addonId)?.name ?? ""}ออกจากวัน${dayLabel}แล้ว`, {
        duration: 10000,
        action: { label: "ย้อนกลับ", onClick: () => addAddon(f.day, f.addonId) },
      });
    }
  };

  const openSwap = (day: DayKey, index: number) => {
    setSwapAt({ day, index });
    setSwapOpen(true);
  };
  const openAddons = (day: DayKey) => {
    setAddonDay(day);
    setAddonOpen(true);
  };

  const okDays = report.days.filter((d) => d.issues.length === 0 && d.empty === 0).length;
  const emptyMeals = report.days.reduce((n, d) => n + d.empty, 0);
  const totalMeals = week.reduce((n, d) => n + d.meals.length, 0);
  const filledMeals = totalMeals - emptyMeals;
  const addonDayLabel = week.find((d) => d.key === addonDay)?.label ?? "";
  const allGood = report.issueCount === 0;

  const startOver = () => {
    const next: Record<string, string> = {};
    week.forEach((d) => d.meals.forEach((_, i) => (next[`${d.key}:${i}`] = EMPTY_MEAL)));
    const previous = replaceSwaps(next);
    toast("ล้างทั้งสัปดาห์แล้ว เลือกใหม่ได้เลย", {
      duration: 10000,
      action: { label: "ย้อนกลับ", onClick: () => replaceSwaps(previous) },
    });
    onGoPick?.();
  };

  const ISSUE_PREVIEW = 3;
  const issues = showAllIssues ? report.weekIssues : report.weekIssues.slice(0, ISSUE_PREVIEW);
  const hiddenIssues = report.weekIssues.length - issues.length;
  const sourceTotal = report.sources.reduce((n, s) => n + s.count, 0);

  const actions = [
    {
      key: "pick",
      icon: BasketShopping,
      label: emptyMeals > 0 ? `เลือกเมนู (ว่าง ${emptyMeals})` : "เลือกเมนู",
      onClick: onGoPick,
      primary: true,
    },
    { key: "sets", icon: Layers, label: "ชุดสำเร็จรูป", onClick: () => setSetsOpen(true), primary: false },
    { key: "reset", icon: Refresh, label: "เริ่มใหม่", onClick: startOver, primary: false },
  ];

  return (
    <>
      {/* สรุปสัปดาห์ */}
      <div className="mt-2 rounded-2xl bg-muted p-4">
        <div className="flex items-center gap-4">
          <ProgressRing
            value={allGood ? 1 : okDays / 7}
            done={allGood}
            size={64}
            label={`ครบ ${okDays} จาก 7 วัน`}
          >
            <span className="text-center leading-tight">
              <span className="block text-base font-semibold text-foreground tabular-nums">{okDays}/7</span>
              <span className="block text-2xs text-muted-foreground">วัน</span>
            </span>
          </ProgressRing>
          <div className="min-w-0 flex-1">
            <p className="text-base font-semibold text-foreground">
              {allGood ? "แผนลงตัวแล้ว" : emptyMeals > 0 ? "ยังเลือกไม่ครบ" : "เกือบลงตัวแล้ว"}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {allGood
                ? "โปรตีน แคลอรี่ ความหลากหลาย ผ่านหมด"
                : emptyMeals > 0
                  ? `ว่าง ${emptyMeals} มื้อ · ปรับอีก ${report.issueCount} เรื่อง`
                  : `ปรับอีก ${report.issueCount} เรื่อง กดแก้ด้านล่างได้เลย`}
            </p>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-2">
          {[
            { icon: ForkKnife, label: "เมนู", value: `${report.uniqueRecipes} อย่าง` },
            { icon: CalendarCheck, label: "เลือกแล้ว", value: `${filledMeals}/${totalMeals} มื้อ` },
            { icon: Wallet, label: "งบสัปดาห์", value: baht(weeklyCost) },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-background px-2.5 py-2">
              <dt className="flex items-center gap-1 text-xs text-muted-foreground">
                <s.icon className="size-3.5" />
                {s.label}
              </dt>
              <dd className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ทางลัด */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        {actions.map((a) =>
          a.onClick ? (
            <button
              key={a.key}
              type="button"
              onClick={a.onClick}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                a.primary
                  ? "border-primary bg-primary text-primary-foreground hover:bg-primary-hover"
                  : "border-border bg-background text-foreground hover:bg-accent"
              )}
            >
              <a.icon className="size-5" />
              <span className="text-xs font-medium leading-tight">{a.label}</span>
            </button>
          ) : null
        )}
      </div>

      {/* ทั้งสัปดาห์ */}
      <Section
        title="ทั้งสัปดาห์"
        action={report.weekIssues.length > 0 ? `ปรับ ${report.weekIssues.length} เรื่อง` : "ผ่าน"}
      >
        {sourceTotal > 0 && (
          <div className="mb-3">
            <p className="text-xs text-muted-foreground">โปรตีนของ {report.mainMeals} มื้อหลัก</p>
            <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-secondary">
              {report.sources.map((s) => (
                <span
                  key={s.source}
                  style={{ width: `${(s.count / sourceTotal) * 100}%`, background: SOURCE_VISUAL[s.source].color }}
                  className="h-full border-r-2 border-background last:border-r-0"
                />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
              {report.sources.map((s) => (
                <span key={s.source} className="flex items-center gap-1 text-xs text-foreground tabular-nums">
                  <span aria-hidden="true">{SOURCE_VISUAL[s.source].emoji}</span>
                  {s.source}
                  <span className="text-muted-foreground">{s.count}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {report.weekIssues.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl bg-success/60 p-3">
            <CheckCircle className="size-5 shrink-0 text-success-foreground" />
            <p className="text-sm text-foreground">ไม่ซ้ำเกิน มีปลาพอ ไม่มีอะไรกินเกิน</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {issues.map((issue) => (
              <IssueCard key={issue.key} issue={issue} onFix={applyFix} />
            ))}
            {(hiddenIssues > 0 || showAllIssues) && report.weekIssues.length > ISSUE_PREVIEW && (
              <Button
                variant="ghost"
                className="self-center"
                onClick={() => setShowAllIssues(!showAllIssues)}
              >
                {showAllIssues ? "ย่อลง" : `ดูอีก ${hiddenIssues} เรื่อง`}
                <ChevronDown
                  data-icon="inline-end"
                  className={cn("transition-transform duration-fast", showAllIssues && "rotate-180")}
                />
              </Button>
            )}
          </div>
        )}
      </Section>

      {/* รายวัน */}
      <Section title="รายวัน" action={`ครบ ${okDays}/7 วัน`}>
        <div className="flex flex-col gap-2">
          {report.days.map((dr) => {
            const plan = week.find((d) => d.key === dr.day)!;
            const resolved = resolveDay(plan, swaps);
            const extras = dayAddons(addons, dr.day);
            const ok = dr.issues.length === 0 && dr.empty === 0;
            const isToday = today?.key === dr.day;
            return (
              <Collapsible
                key={dr.day}
                defaultOpen={!ok}
                className="rounded-xl border border-border bg-background"
              >
                <CollapsibleTrigger className="group/day flex w-full items-center gap-3 rounded-xl p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <DayStatusIcon dr={dr} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="text-base font-semibold text-foreground">{dr.label}</span>
                      {isToday && <Badge variant="info">วันนี้</Badge>}
                    </span>
                    <span className="block text-xs text-muted-foreground tabular-nums">
                      {dayTypeInfo(dr.type).label}
                      {dr.empty > 0
                        ? ` · ว่าง ${dr.empty} มื้อ`
                        : ` · ${fmt(dr.total.kcal)} kcal · โปรตีน ${dr.total.protein} g`}
                    </span>
                  </span>
                  <ChevronDown className="size-4 shrink-0 text-icon transition-transform duration-fast ease-smooth-out group-data-[state=open]/day:rotate-180" />
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className="border-t border-border px-3 pt-3 pb-2">
                    {dr.empty > 0 ? (
                      <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                        เลือกให้ครบก่อน แล้วค่อยเช็กแคลอรี่กับโปรตีนให้
                      </p>
                    ) : (
                      <div className="flex gap-4">
                        <MiniMeter icon={Flame} label="แคลอรี่" value={dr.total.kcal} unit="kcal" min={dr.kcalMin} max={dr.kcalMax} />
                        <MiniMeter icon={SLOT_VISUAL.postworkout.icon} label="โปรตีน" value={dr.total.protein} unit="g" min={dr.minProtein} />
                      </div>
                    )}

                    {dr.issues.length > 0 && (
                      <div className="mt-3 flex flex-col gap-2">
                        {dr.issues.map((issue) => (
                          <IssueCard key={issue.key} issue={issue} onFix={applyFix} />
                        ))}
                      </div>
                    )}

                    <ul className="mt-2">
                      {resolved.meals.map((meal, index) => {
                        const empty = isEmptyMeal(meal.recipeId);
                        const uses = empty ? 0 : weekUseCount(week, swaps, meal.recipeId);
                        const sv = SLOT_VISUAL[meal.slot];
                        return (
                          <li key={index}>
                            <button
                              type="button"
                              onClick={() => openSwap(dr.day, index)}
                              className="flex w-full items-center gap-3 rounded-lg py-2.5 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "flex size-10 shrink-0 items-center justify-center rounded-xl text-xl",
                                  empty ? "border-2 border-dashed border-border" : "bg-muted"
                                )}
                              >
                                {empty ? <Plus className="size-4 text-icon" /> : meal.emoji}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <sv.icon className="size-3.5" />
                                  {MEAL_SLOT_LABEL[meal.slot]} · {meal.time}
                                </span>
                                <span
                                  className={cn(
                                    "block text-sm",
                                    empty ? "text-muted-foreground" : "font-medium text-foreground"
                                  )}
                                >
                                  {empty ? "ยังว่าง แตะเพื่อเลือก" : getRecipe(meal.recipeId)?.name ?? meal.menu}
                                </span>
                                {!empty && (
                                  <span className="block text-xs text-muted-foreground tabular-nums">
                                    {meal.macros.kcal} kcal · โปรตีน {meal.macros.protein} g
                                  </span>
                                )}
                                {uses > 2 && (
                                  <span className="mt-1 flex">
                                    <Badge variant="orange">ซ้ำ {uses} มื้อ</Badge>
                                  </span>
                                )}
                              </span>
                              <ChevronRight className="size-4 shrink-0 text-icon" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>

                    {extras.map((a, i) => (
                      <AddonRow key={`${a.id}:${i}`} addon={a} day={dr.day} className="border-0" />
                    ))}

                    <Button variant="ghost" size="sm" className="mt-1" onClick={() => openAddons(dr.day)}>
                      <Plus data-icon="inline-start" />
                      เติมของ
                    </Button>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      </Section>

      <MealSwapSheet
        open={swapOpen}
        onOpenChange={setSwapOpen}
        day={swapAt.day}
        index={swapAt.index}
        isToday={today?.key === swapAt.day}
      />
      <Sheet open={setsOpen} onOpenChange={setSetsOpen}>
        <SheetContent side="bottom" className="gap-0">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <SheetHeader>
              <SheetTitle>เริ่มจากชุดสำเร็จรูป</SheetTitle>
              <SheetDescription>
                คุมแคลอรี่กับโปรตีนมาให้แล้ว ใช้แล้วค่อยปรับเองทีหลังได้
              </SheetDescription>
            </SheetHeader>
            <div className="px-4 pb-4">
              <MenuSetsView onApplied={() => setSetsOpen(false)} />
            </div>
          </div>
        </SheetContent>
      </Sheet>
      <AddonSheet
        open={addonOpen}
        onOpenChange={setAddonOpen}
        day={addonDay}
        dayLabel={addonDayLabel}
      />
    </>
  );
}
