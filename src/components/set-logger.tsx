"use client";

import * as React from "react";
import { Eraser, TrendUp } from "reicon-react";
import type { Exercise } from "@/data/types";
import { useAppStore } from "@/lib/store";
import { lastLift, suggestProgression } from "@/lib/workout";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

/** ช่องบันทึกน้ำหนัก × ครั้งของแต่ละเซ็ต (เฉพาะวันนี้) — อยู่ในส่วนที่กางของแถวท่า */
export function SetLogger({
  exercise,
  todayISO,
}: {
  exercise: Exercise;
  todayISO: string;
}) {
  const log = useAppStore((s) => s.log);
  const logSet = useAppStore((s) => s.logSet);
  const clearLift = useAppStore((s) => s.clearLift);
  const [resetKey, setResetKey] = React.useState(0);

  const saved = log[todayISO]?.lifts?.[exercise.name] ?? [];
  const last = lastLift(log, exercise.name, todayISO);
  const sug = suggestProgression(exercise.reps, last);
  const hasData = saved.some((s) => s.reps > 0 || s.kg > 0);
  const increase = sug.kind === "increase";

  return (
    <div className="flex flex-col gap-2.5">
      {last && (
        <p className="text-xs text-muted-foreground">
          ครั้งก่อน ({last.date}):{" "}
          <span className="font-medium text-foreground tabular-nums">
            {last.sets.map((s) => `${s.kg}×${s.reps}`).join(", ")}
          </span>
        </p>
      )}

      {sug.kind !== "none" && (
        <p
          className={cn(
            "flex items-start gap-1.5 text-xs",
            increase ? "text-foreground" : "text-muted-foreground"
          )}
        >
          <TrendUp
            className={cn(
              "mt-0.5 size-3.5 shrink-0",
              increase ? "text-link" : "text-icon"
            )}
          />
          <span>{sug.text}</span>
        </p>
      )}

      <div className="flex flex-col gap-2">
        {Array.from({ length: exercise.sets }).map((_, i) => (
          <SetRow
            key={`${resetKey}-${i}`}
            index={i}
            initialKg={saved[i]?.kg}
            initialReps={saved[i]?.reps}
            onCommit={(kg, reps) => logSet(todayISO, exercise.name, i, kg, reps)}
          />
        ))}
      </div>

      {hasData && (
        <Button
          variant="ghost"
          size="xs"
          className="w-fit text-muted-foreground"
          onClick={() => {
            clearLift(todayISO, exercise.name);
            setResetKey((k) => k + 1);
          }}
        >
          <Eraser data-icon="inline-start" />
          ลบที่บันทึกไว้
        </Button>
      )}
    </div>
  );
}

function SetRow({
  index,
  initialKg,
  initialReps,
  onCommit,
}: {
  index: number;
  initialKg?: number;
  initialReps?: number;
  onCommit: (kg: number, reps: number) => void;
}) {
  const [kg, setKg] = React.useState(initialKg ? String(initialKg) : "");
  const [reps, setReps] = React.useState(initialReps ? String(initialReps) : "");

  const commit = () => onCommit(parseFloat(kg) || 0, parseInt(reps, 10) || 0);

  return (
    <div className="flex items-center gap-2">
      <span className="w-11 shrink-0 text-xs text-muted-foreground tabular-nums">
        เซ็ต {index + 1}
      </span>
      <InputGroup className="flex-1">
        <InputGroupInput
          type="number"
          inputMode="decimal"
          value={kg}
          onChange={(e) => setKg(e.target.value)}
          onBlur={commit}
          placeholder="0"
          aria-label={`น้ำหนักเซ็ต ${index + 1} (กิโลกรัม)`}
          className="tabular-nums"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText>กก.</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <span aria-hidden="true" className="text-xs text-faint-foreground">
        ×
      </span>
      <InputGroup className="flex-1">
        <InputGroupInput
          type="number"
          inputMode="numeric"
          value={reps}
          onChange={(e) => setReps(e.target.value)}
          onBlur={commit}
          placeholder="0"
          aria-label={`จำนวนครั้งเซ็ต ${index + 1}`}
          className="tabular-nums"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText>ครั้ง</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
