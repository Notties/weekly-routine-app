"use client";

import * as React from "react";
import { profile, week } from "@/data";
import type { DayKey } from "@/data/types";
import { useAppStore } from "@/lib/store";
import { effectiveProfile, followToday, toISODate } from "@/lib/tracking";
import { useToday } from "@/hooks/use-today";
import { dayAddons } from "@/lib/addons";
import { resolveDay } from "@/lib/meals";
import { bagMoveNote } from "@/lib/prep";
import { cn } from "@/lib/utils";
import { isDayTab, tabLabel, type TabKey } from "@/components/nav-items";
import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";
import { DayPicker } from "@/components/day-picker";
import { DayLine } from "@/components/day-line";
import { dayTypeInfo } from "@/components/day-type-badge";
import { TimelineView } from "@/components/views/timeline-view";
import { WorkoutView } from "@/components/views/workout-view";
import { MealView } from "@/components/views/meal-view";
import { ShoppingView } from "@/components/views/shopping-view";
import { MenuView } from "@/components/views/menu-view";
import { MeView } from "@/components/views/me-view";
import { AppSkeleton } from "@/components/app-skeleton";
import { MealSwapSheet } from "@/components/meal-swap-sheet";
import { SetupSheet } from "@/components/setup-sheet";
import { RestTimerBar } from "@/components/rest-timer-bar";

export function RoutineApp() {
  const hasHydrated = useAppStore((s) => s.hasHydrated);
  const selected = useAppStore((s) => s.selectedDay);
  const swaps = useAppStore((s) => s.swaps);
  const addons = useAppStore((s) => s.addons);
  const profileOverride = useAppStore((s) => s.profileOverride);
  const log = useAppStore((s) => s.log);
  const timerActive = useAppStore((s) => s.restEndsAt != null);
  const setSelectedDay = useAppStore((s) => s.setSelectedDay);
  const toggleMeal = useAppStore((s) => s.toggleMeal);
  const addWater = useAppStore((s) => s.addWater);
  const addExtra = useAppStore((s) => s.addExtra);
  const clearExtra = useAppStore((s) => s.clearExtra);
  const setWorkoutDone = useAppStore((s) => s.setWorkoutDone);

  // "วันนี้" อัปเดตเองเมื่อข้ามเที่ยงคืน (ชื่อวันกับวันที่มาจากเวลาเดียวกัน)
  const now = useToday();
  const today = now?.key ?? null;
  const [tab, setTab] = React.useState<TabKey>("routine");
  // แผ่นเปลี่ยนเมนูตัวเดียวของทั้งหน้ารูทีนและแท็บอาหาร
  // (เก็บตำแหน่งมื้อล่าสุดไว้ตอนปิด ให้เนื้อหาไม่กระโดดระหว่างแผ่นเลื่อนลง)
  const [swapIndex, setSwapIndex] = React.useState(0);
  const [swapOpen, setSwapOpen] = React.useState(false);
  const touchStart = React.useRef<{ x: number; y: number } | null>(null);
  const prevToday = React.useRef<DayKey | null>(null);

  // mount: โหลด state จาก localStorage
  React.useEffect(() => {
    useAppStore.getState().hydrate();
  }, []);

  // ยังไม่เคยเลือกวัน → ใช้วันนี้ · ข้ามวันขณะดู "วันนี้" อยู่ → ตามไปวันใหม่
  React.useEffect(() => {
    if (!hasHydrated || !today) return;
    const next = followToday(selected, prevToday.current, today);
    prevToday.current = today;
    if (next !== selected) setSelectedDay(next);
  }, [hasHydrated, selected, today, setSelectedDay]);

  const navigate = (next: TabKey) => {
    setTab(next);
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  };

  const changeDayBy = (dir: number) => {
    const cur = selected ?? "mon";
    const idx = week.findIndex((d) => d.key === cur);
    const next = (idx + dir + week.length) % week.length;
    setSelectedDay(week[next].key);
  };

  // แผงล่าง (Sheet) อยู่ใน portal แต่ event ของ React ยัง bubble ผ่านมาถึง <main>
  // — นับเฉพาะการปัดที่เกิดในหน้าเอง ไม่ใช่ในแผง
  const isOwnTouch = (e: React.TouchEvent) =>
    e.currentTarget.contains(e.target as Node);

  const onTouchStart = (e: React.TouchEvent) => {
    if (!isOwnTouch(e)) {
      touchStart.current = null;
      return;
    }
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  // ปัดซ้าย/ขวาเพื่อเปลี่ยนวัน (เฉพาะหน้าที่ผูกกับวัน)
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || !isDayTab(tab) || !isOwnTouch(e)) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      changeDayBy(dx < 0 ? 1 : -1);
    }
  };

  if (!hasHydrated || !selected) {
    return <AppSkeleton />;
  }

  const day = week.find((d) => d.key === selected) ?? week[0];
  const resolvedDay = resolveDay(day, swaps);
  const effProfile = effectiveProfile(profile, profileOverride, log);
  const todayISO = now?.iso ?? toISODate(new Date());
  const isToday = selected === today;
  const dateLog = log[todayISO];
  const dayTab = isDayTab(tab);

  const openSwap = (mealIndex: number) => {
    setSwapIndex(mealIndex);
    setSwapOpen(true);
  };

  let content: React.ReactNode = null;
  switch (tab) {
    case "routine":
      content = (
        <TimelineView
          day={resolvedDay}
          isToday={isToday}
          prepNote={bagMoveNote(week, swaps, selected)}
          onOpenMeal={openSwap}
          onOpenWorkout={() => navigate("workout")}
          mealsDone={isToday ? dateLog?.meals : undefined}
          workoutDone={isToday && !!dateLog?.workoutDone}
        />
      );
      break;
    case "workout":
      content = (
        <WorkoutView
          day={resolvedDay}
          done={!!dateLog?.workoutDone}
          isToday={isToday}
          todayISO={todayISO}
          onToggleDone={() => setWorkoutDone(todayISO, !dateLog?.workoutDone)}
        />
      );
      break;
    case "meal":
      content = (
        <MealView
          day={resolvedDay}
          profile={effProfile}
          onOpenSwap={openSwap}
          dateLog={dateLog}
          isToday={isToday}
          onToggleMeal={(i) => toggleMeal(todayISO, i)}
          onAddWater={(d) => addWater(todayISO, d)}
          onAddExtra={(k, p) => addExtra(todayISO, k, p)}
          onClearExtra={() => clearExtra(todayISO)}
          addons={dayAddons(addons, selected)}
        />
      );
      break;
    case "shopping":
      content = <ShoppingView swaps={swaps} addons={addons} />;
      break;
    case "menu":
      content = <MenuView />;
      break;
    case "me":
      content = <MeView todayISO={todayISO} />;
      break;
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <AppHeader
        title={tabLabel(tab)}
        onOpenProfile={() => navigate("me")}
        onBack={tab === "me" ? () => navigate("routine") : undefined}
      >
        {dayTab && (
          <DayPicker
            selected={selected}
            today={today}
            onSelect={setSelectedDay}
          />
        )}
      </AppHeader>

      <main
        className={cn(
          "flex-1 px-4",
          "pb-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom)+2rem)]",
          timerActive &&
            "pb-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom)+7rem)]"
        )}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* key เปลี่ยนเมื่อสลับหน้า/วัน → เล่น page-in ซ้ำ (เลื่อนขึ้น 8px + เบลอ 3px) */}
        <div
          key={dayTab ? `${tab}:${selected}` : tab}
          className="animate-page-in"
        >
          {dayTab && (
            <DayLine
              label={day.label}
              typeLabel={dayTypeInfo(day.type).label}
              isToday={isToday}
              onGoToday={
                today && !isToday ? () => setSelectedDay(today) : undefined
              }
            />
          )}
          {content}
        </div>
      </main>

      <BottomNav active={tab} onNavigate={navigate} />
      <RestTimerBar />
      <MealSwapSheet
        open={swapOpen}
        onOpenChange={setSwapOpen}
        day={selected}
        index={swapIndex}
        isToday={isToday}
      />
      <SetupSheet todayISO={todayISO} />
    </div>
  );
}
