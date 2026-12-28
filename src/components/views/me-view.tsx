"use client";

import * as React from "react";
import {
  CalendarCheck,
  Edit,
  Fire,
  PercentCircle,
  Weight,
  TrendDown,
  TrendUp,
  Trophy,
} from "reicon-react";
import { toast } from "sonner";
import { profile, week } from "@/data";
import { useAppStore } from "@/lib/store";
import {
  effectiveProfile,
  weightSeries,
  dayAdherence,
  computeStreak,
  daysHitInLast,
  dayKeyForDate,
  adherenceHistory,
  WATER_TARGET_ML,
} from "@/lib/tracking";
import { bmr, dailyTarget } from "@/lib/nutrition";
import { personalRecords } from "@/lib/workout";
import { AdherenceHeatmap } from "@/components/adherence-heatmap";
import { WeightTrend } from "@/components/weight-trend";
import { FoldCard } from "@/components/fold-card";
import { IconTile, ProgressRing } from "@/components/menu-visuals";
import { ProfileAvatar } from "@/components/profile-avatar";
import { SexPicker } from "@/components/sex-picker";
import { Section } from "@/components/section";
import { dayTypeInfo } from "@/components/day-type-badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/**
 * หน้าโปรไฟล์: การ์ดสรุปตัวเลขร่างกาย → เป้าต่อวัน → จดน้ำหนัก + กราฟ
 * → ประวัติ 8 สัปดาห์ → สถิติยก → แก้โปรไฟล์
 */
export function MeView({ todayISO }: { todayISO: string }) {
  const log = useAppStore((s) => s.log);
  const profileOverride = useAppStore((s) => s.profileOverride);
  const logWeight = useAppStore((s) => s.logWeight);
  const setProfileField = useAppStore((s) => s.setProfileField);
  const weightId = React.useId();
  const sexLabelId = React.useId();

  const eff = effectiveProfile(profile, profileOverride, log);
  const series = weightSeries(log);
  const hasLog = Object.keys(log).length > 0;
  const weightDelta =
    series.length >= 2
      ? Math.round((series[series.length - 1].kg - series[0].kg) * 10) / 10
      : null;
  const todayDay =
    week.find((d) => d.key === dayKeyForDate(todayISO)) ?? week[0];
  const adh = dayAdherence(todayDay, log[todayISO], WATER_TARGET_ML);
  const streak = computeStreak(log, week, todayISO);
  const hit7 = daysHitInLast(log, week, todayISO, 7);
  const heat = adherenceHistory(log, week, todayISO, 8);
  const target = dailyTarget(eff, todayDay.type);
  const prs = personalRecords(log);
  const hasFat = eff.bodyFatPct != null && eff.bodyFatPct > 0;

  const [weightInput, setWeightInput] = React.useState<string>(
    log[todayISO]?.weightKg != null ? String(log[todayISO]?.weightKg) : ""
  );

  const saveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const kg = parseFloat(weightInput);
    if (!Number.isNaN(kg) && kg > 0) {
      logWeight(todayISO, kg);
      toast.success("บันทึกน้ำหนักแล้ว");
    }
  };

  const bodyTiles = [
    { icon: Weight, label: "น้ำหนัก", value: `${eff.weightKg} กก.` },
    { icon: PercentCircle, label: "ไขมัน", value: hasFat ? `${eff.bodyFatPct}%` : "ยังไม่ใส่" },
    { icon: Fire, label: "ทำต่อเนื่อง", value: `${streak} วัน` },
  ];
  const targetTiles = [
    { label: "แคลอรี่", value: fmt(target.kcal), unit: "kcal" },
    { label: "โปรตีน", value: fmt(target.protein), unit: "g" },
    { label: "คาร์บ", value: fmt(target.carb), unit: "g" },
    { label: "ไขมัน", value: fmt(target.fat), unit: "g" },
  ];

  return (
    <>
      {/* สรุป */}
      <div className="mt-2 rounded-2xl bg-muted p-4">
        <div className="flex items-center gap-4">
          <ProgressRing
            value={adh.total > 0 ? adh.done / adh.total : 0}
            done={adh.total > 0 && adh.done === adh.total}
            size={64}
            label={`วันนี้ทำแล้ว ${adh.done} จาก ${adh.total} อย่าง`}
          >
            <span className="text-center leading-tight">
              <span className="block text-base font-semibold text-foreground tabular-nums">
                {adh.done}/{adh.total}
              </span>
              <span className="block text-2xs text-muted-foreground">วันนี้</span>
            </span>
          </ProgressRing>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-base font-semibold text-foreground tabular-nums">
              <ProfileAvatar size="sm" />
              {eff.sex} · {eff.age} ปี · {eff.heightCm} ซม.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{eff.goal}</p>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-2">
          {bodyTiles.map((t) => (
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

      {/* เป้าต่อวัน */}
      <Section title="เป้าวันนี้" action={dayTypeInfo(todayDay.type).label}>
        <dl className="grid grid-cols-4 gap-2">
          {targetTiles.map((t) => (
            <div key={t.label} className="rounded-xl border border-border px-2 py-2 text-center">
              <dt className="text-xs text-muted-foreground">{t.label}</dt>
              <dd className="text-base font-semibold text-foreground tabular-nums">{t.value}</dd>
              <dd className="text-xs text-muted-foreground">{t.unit}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted-foreground tabular-nums">
          คิดจากน้ำหนัก {eff.weightKg} กก.
          {hasFat ? ` กับไขมัน ${eff.bodyFatPct}%` : ""} · เผาผลาญขั้นต่ำ {fmt(bmr(eff))} kcal
        </p>
      </Section>

      {/* น้ำหนัก */}
      <Section title="น้ำหนัก" action={`ล่าสุด ${eff.weightKg} กก.`}>
        <div className="rounded-2xl border border-border p-3">
          <form onSubmit={saveWeight}>
            <Field>
              <FieldLabel htmlFor={weightId} className="flex items-center gap-2">
                <IconTile icon={Weight} tone="blue" size="sm" />
                น้ำหนักวันนี้
              </FieldLabel>
              <div className="flex items-center gap-2">
                <InputGroup>
                  <InputGroupInput
                    id={weightId}
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    placeholder="0.0"
                    className="tabular-nums"
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupText>กก.</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                <Button type="submit" className="shrink-0">
                  บันทึก
                </Button>
              </div>
            </Field>
          </form>

          {weightDelta != null && weightDelta !== 0 && (
            <p
              className={cn(
                "mt-3 flex items-center gap-1.5 text-xs font-medium",
                weightDelta < 0 ? "text-tag-green-foreground" : "text-tag-orange-foreground"
              )}
            >
              {weightDelta < 0 ? <TrendDown className="size-3.5" /> : <TrendUp className="size-3.5" />}
              {weightDelta < 0 ? `ลดมา ${Math.abs(weightDelta)} กก.` : `เพิ่มมา ${weightDelta} กก.`}
              <span className="font-normal text-muted-foreground">จากที่เริ่มบันทึก</span>
            </p>
          )}
          <div className="mt-3">
            <WeightTrend series={series} />
          </div>
        </div>
      </Section>

      {/* ประวัติ */}
      <Section title="ประวัติ 8 สัปดาห์" action={`7 วันล่าสุด ถึงเป้า ${hit7} วัน`}>
        <div className="rounded-2xl border border-border p-3">
          <p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
            <IconTile icon={CalendarCheck} tone="green" size="sm" />
            {hasLog
              ? "1 แถว = 1 สัปดาห์ ยิ่งเข้มยิ่งทำครบ แตะช่องเพื่อดูวันนั้น"
              : "ยังไม่มีประวัติ ติ๊กสิ่งที่ทำหรือจดน้ำหนักวันนี้ แล้วช่องจะค่อย ๆ เข้มขึ้น"}
          </p>
          <AdherenceHeatmap cells={heat} log={log} todayISO={todayISO} />
        </div>
      </Section>

      <FoldCard
        icon={Trophy}
        tone="yellow"
        title="น้ำหนักสูงสุดแต่ละท่า"
        meta={prs.length > 0 ? `${prs.length} ท่า` : undefined}
        className="mt-6"
      >
        {prs.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            ยังไม่มีข้อมูล จดน้ำหนักที่ยกในหน้าออกกำลัง แล้วสถิติจะขึ้นตรงนี้
          </p>
        ) : (
          <Table aria-label="น้ำหนักสูงสุดแต่ละท่า">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>ท่า</TableHead>
                <TableHead className="text-right">สูงสุด</TableHead>
                <TableHead className="text-right">วันที่</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {prs.map((pr) => (
                <TableRow key={pr.exercise}>
                  <TableCell className="font-medium whitespace-normal">{pr.exercise}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {pr.kg} กก. × {pr.reps}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground tabular-nums">
                    {new Date(`${pr.date}T00:00:00`).toLocaleDateString("th-TH", {
                      day: "numeric",
                      month: "short",
                    })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </FoldCard>

      <FoldCard icon={Edit} tone="gray" title="แก้โปรไฟล์" className="mt-2">
        <p className="mb-4 text-xs text-muted-foreground">
          แก้แล้วบันทึกให้เอง ไม่ต้องกดปุ่ม
        </p>
        <FieldGroup>
          <Field>
            <FieldLabel id={sexLabelId}>เพศ</FieldLabel>
            <SexPicker
              value={eff.sex}
              onChange={(v) => setProfileField("sex", v)}
              labelledBy={sexLabelId}
            />
          </Field>
          <ProfileField
            label="เป้าหมาย"
            value={eff.goal}
            onCommit={(v) => setProfileField("goal", v)}
          />
          <div className="grid grid-cols-2 gap-3">
            <ProfileField
              label="ส่วนสูง"
              unit="ซม."
              type="number"
              value={String(eff.heightCm)}
              onCommit={(v) => setProfileField("heightCm", Number(v) || eff.heightCm)}
            />
            <ProfileField
              label="อายุ"
              unit="ปี"
              type="number"
              value={String(eff.age)}
              onCommit={(v) => setProfileField("age", Number(v) || eff.age)}
            />
          </div>
          <ProfileField
            label="ไขมันในร่างกาย (%)"
            unit="%"
            description="ดูจากผล InBody ใส่แล้วเป้าแคลอรี่จะแม่นขึ้น"
            type="number"
            value={hasFat ? String(eff.bodyFatPct) : ""}
            onCommit={(v) => setProfileField("bodyFatPct", Math.max(0, Number(v) || 0))}
          />
          <ProfileField
            label="เวลาออกกำลัง"
            value={eff.workoutWindow}
            onCommit={(v) => setProfileField("workoutWindow", v)}
          />
        </FieldGroup>
      </FoldCard>
    </>
  );
}

function ProfileField({
  label,
  value,
  onCommit,
  unit,
  description,
  type = "text",
}: {
  label: string;
  value: string;
  onCommit: (v: string) => void;
  unit?: string;
  description?: string;
  type?: string;
}) {
  const id = React.useId();
  const commit = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value !== value) {
      onCommit(e.target.value);
      toast.success("บันทึกแล้ว");
    }
  };
  const inputProps = {
    id,
    type,
    inputMode: type === "number" ? ("decimal" as const) : undefined,
    defaultValue: value,
    onBlur: commit,
    "aria-describedby": description ? `${id}-description` : undefined,
    className: "tabular-nums",
  };

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {unit ? (
        <InputGroup>
          <InputGroupInput {...inputProps} />
          <InputGroupAddon align="inline-end">
            <InputGroupText>{unit}</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      ) : (
        <Input {...inputProps} />
      )}
      {description && (
        <FieldDescription id={`${id}-description`}>{description}</FieldDescription>
      )}
    </Field>
  );
}
