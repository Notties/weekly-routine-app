import type { Addon } from "@/data/addons";
import type { Profile, ResolvedDay, DayLog } from "@/data/types";
import { waterTip, water } from "@/data";
import { bottlesPerDay } from "@/lib/cost";
import { addonMacros } from "@/lib/addons";
import { isEmptyMeal } from "@/lib/meals";
import { sumMacros, dailyTarget } from "@/lib/nutrition";
import { toMinutes } from "@/lib/timeline";
import { DailyNutritionSummary } from "@/components/daily-nutrition-summary";
import { WaterRow } from "@/components/water-row";
import { ExtraFoodRow } from "@/components/extra-food-sheet";
import { MealRow } from "@/components/meal-row";
import { AddonRow } from "@/components/addon-sheet";
import { Section } from "@/components/section";

export function MealView({
  day,
  profile,
  onOpenSwap,
  dateLog,
  isToday,
  onToggleMeal,
  onAddWater,
  onAddExtra,
  onClearExtra,
  addons = [],
}: {
  day: ResolvedDay;
  /** ของเติมที่ใส่ไว้ในวันนี้จากหน้าจัดเมนูเอง */
  addons?: Addon[];
  profile: Profile;
  /** เปิดแผ่นเปลี่ยนเมนูของมื้อ (ตำแหน่งใน day.meals) */
  onOpenSwap: (mealIndex: number) => void;
  dateLog?: DayLog;
  isToday: boolean;
  onToggleMeal: (index: number) => void;
  onAddWater: (deltaMl: number) => void;
  onAddExtra: (kcal: number, protein: number) => void;
  onClearExtra: () => void;
}) {
  // เรียงตามเวลา แต่คงดัชนีเดิมไว้ (ใช้สลับเมนูให้ตรงช่อง)
  const meals = day.meals
    .map((meal, index) => ({ meal, index }))
    .sort((a, b) => toMinutes(a.meal.time) - toMinutes(b.meal.time));

  const planTotal = sumMacros([
    ...day.meals.map((m) => m.macros),
    ...addons.map(addonMacros),
  ]);
  // อาหารนอกแผนบันทึกไว้กับวันนี้ — วันอื่นแสดงแค่ยอดตามแผน
  const extra = isToday ? dateLog?.extra : undefined;
  const total = {
    kcal: planTotal.kcal + (extra?.kcal ?? 0),
    protein: planTotal.protein + (extra?.protein ?? 0),
    carb: planTotal.carb,
    fat: planTotal.fat,
  };
  const target = dailyTarget(profile, day.type);

  return (
    <>
      <DailyNutritionSummary
        total={total}
        target={target}
        eaten={
          isToday
            ? {
                done: day.meals.filter((m, i) => !isEmptyMeal(m.recipeId) && dateLog?.meals?.[i]).length,
                total: day.meals.filter((m) => !isEmptyMeal(m.recipeId)).length,
              }
            : undefined
        }
      />
      <WaterRow
        litersPerDay={water.litersPerDay}
        bottlesPerDay={bottlesPerDay(water.litersPerDay, water.pack.literEach)}
        tip={waterTip}
        waterMl={dateLog?.waterMl ?? 0}
        editable={isToday}
        onAdd={onAddWater}
      />
      {isToday && (
        <ExtraFoodRow
          extra={dateLog?.extra}
          onAdd={onAddExtra}
          onClear={onClearExtra}
        />
      )}

      <Section title="มื้ออาหาร" action={`${day.meals.length} มื้อ`}>
        <div className="flex flex-col gap-2">
        {meals.map(({ meal, index }) => (
          <MealRow
            key={index}
            meal={meal}
            onOpenSwap={() => onOpenSwap(index)}
            showDone={isToday}
            done={isToday && !!dateLog?.meals?.[index]}
            onToggleDone={() => onToggleMeal(index)}
          />
        ))}
        {addons.map((a, i) => (
          <AddonRow
            key={`${a.id}:${i}`}
            addon={a}
            day={day.key}
            className="rounded-xl border border-border px-3"
          />
        ))}
        </div>
      </Section>
    </>
  );
}
