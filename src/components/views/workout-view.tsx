"use client";

import {
  Check,
  CheckCircle,
  Clock,
  Dumbbell,
  Fire,
  Layers,
  Moon,
  Run,
  Timer,
  TrendUp,
  Wind,
} from "reicon-react";
import type { ResolvedDay } from "@/data/types";
import { progressionTips } from "@/data";
import { useAppStore } from "@/lib/store";
import { toMinutes } from "@/lib/timeline";
import { ExerciseRow, isLogged } from "@/components/exercise-row";
import { BulletList } from "@/components/blocks";
import { FoldCard } from "@/components/fold-card";
import { IconTile, ProgressRing } from "@/components/menu-visuals";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";

/**
 * หน้าออกกำลัง: การ์ดสรุป (วันนี้มีวงแหวนบอกว่าจดไปแล้วกี่ท่า) → วอร์มอัพ → ท่าเป็นการ์ด
 * → คูลดาวน์ → ปุ่มเล่นเสร็จอยู่ท้ายหน้า ตามลำดับที่ทำจริง
 */
export function WorkoutView({
  day,
  done = false,
  isToday = false,
  todayISO,
  onToggleDone,
}: {
  day: ResolvedDay;
  done?: boolean;
  isToday?: boolean;
  todayISO?: string;
  onToggleDone?: () => void;
}) {
  const lifts = useAppStore((s) => (todayISO ? s.log[todayISO]?.lifts : undefined));

  if (!day.workout) {
    return (
      <div className="mt-2 flex flex-col items-center rounded-2xl bg-muted px-4 py-8 text-center">
        <IconTile icon={Moon} tone="blue" size="lg" />
        <p className="mt-3 text-base font-semibold text-foreground">
          {isToday ? "วันนี้พัก" : `วัน${day.label}เป็นวันพัก`}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          ให้กล้ามได้พัก อยากขยับก็เดินเล่นหรือยืดเบา ๆ
        </p>
      </div>
    );
  }

  const { workout, title, type } = day;
  // วันที่ไม่ใช่วันเล่นเวตแต่มีโปรแกรม = คาร์ดิโอเบา ๆ (ในข้อมูล type เป็น rest)
  const cardio = type !== "weights";
  const total = workout.exercises.length;
  const loggedCount = isToday
    ? workout.exercises.filter((ex) => isLogged(lifts?.[ex.name])).length
    : 0;
  const totalSets = workout.exercises.reduce((n, ex) => n + ex.sets, 0);

  const status = !isToday
    ? "ดูท่าล่วงหน้าได้ ส่วนการจดทำได้ในวันจริง"
    : done
      ? "เล่นเสร็จแล้ว เก่งมาก"
      : cardio
        ? "ทำเสร็จแล้วกดปุ่มด้านล่างได้เลย"
        : loggedCount === 0
          ? "แตะท่าเพื่อจดน้ำหนักที่ยก"
          : `จดแล้ว ${loggedCount} จาก ${total} ท่า`;

  const minutes = toMinutes(workout.time.end) - toMinutes(workout.time.start);
  const tiles = [
    { icon: Clock, label: "เริ่ม", value: workout.time.start },
    { icon: Timer, label: "ใช้เวลา", value: `${minutes} นาที` },
    ...(cardio ? [] : [{ icon: Layers, label: "เซ็ตรวม", value: `${totalSets} เซ็ต` }]),
  ];

  return (
    <>
      {/* สรุป */}
      <div className="mt-2 rounded-2xl bg-muted p-4">
        <div className="flex items-center gap-4">
          {isToday && !cardio ? (
            <ProgressRing
              value={done ? 1 : loggedCount / total}
              done={done}
              size={64}
              label={`จดแล้ว ${loggedCount} จาก ${total} ท่า`}
            >
              {done ? (
                <Check className="size-6 text-success-foreground" />
              ) : (
                <span className="text-center leading-tight">
                  <span className="block text-base font-semibold text-foreground tabular-nums">
                    {loggedCount}/{total}
                  </span>
                  <span className="block text-2xs text-muted-foreground">ท่า</span>
                </span>
              )}
            </ProgressRing>
          ) : (
            <IconTile
              icon={done ? Check : cardio ? Run : Dumbbell}
              tone={done ? "green" : cardio ? "green" : "purple"}
              size="lg"
            />
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{status}</p>
          </div>
        </div>
        <dl className={cardio ? "mt-4 grid grid-cols-2 gap-2" : "mt-4 grid grid-cols-3 gap-2"}>
          {tiles.map((t) => (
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

      <FoldCard
        icon={Fire}
        tone="orange"
        title="วอร์มอัพ"
        meta={`${workout.warmup.length} ข้อ`}
        className="mt-3"
      >
        <BulletList items={workout.warmup} />
      </FoldCard>

      <Section title={cardio ? "กิจกรรม" : "ท่าออกกำลัง"} action={cardio ? undefined : `${total} ท่า`}>
        <div className="flex flex-col gap-2">
          {workout.exercises.map((ex, i) => (
            <ExerciseRow key={i} exercise={ex} index={i} isToday={isToday} todayISO={todayISO} />
          ))}
        </div>
      </Section>

      <FoldCard
        icon={Wind}
        tone="blue"
        title="คูลดาวน์"
        meta={`${workout.cooldown.length} ข้อ`}
        className="mt-3"
      >
        <BulletList items={workout.cooldown} />
      </FoldCard>

      {/* progression (เฉพาะวันเล่นเวต) */}
      {!cardio && (
        <FoldCard icon={TrendUp} tone="green" title="เพิ่มน้ำหนักตอนไหนดี" className="mt-2">
          <BulletList items={progressionTips} />
        </FoldCard>
      )}

      {/* เล่นเสร็จ — อยู่ท้ายหน้าตามลำดับที่ทำจริง */}
      {isToday &&
        (done ? (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-success/60 p-4">
            <CheckCircle className="size-6 shrink-0 text-success-foreground" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">เล่นเสร็จแล้ว</p>
              <p className="text-xs text-muted-foreground">นับเข้าประวัติของวันนี้ให้แล้ว</p>
            </div>
            <Button variant="ghost" onClick={onToggleDone}>
              ยกเลิก
            </Button>
          </div>
        ) : (
          <Button size="lg" className="mt-4 w-full" onClick={onToggleDone}>
            <Check data-icon="inline-start" />
            กดเมื่อเล่นเสร็จ
          </Button>
        ))}
    </>
  );
}
