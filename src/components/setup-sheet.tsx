"use client";

import * as React from "react";
import type { ISODate, Sex } from "@/data/types";
import { useAppStore } from "@/lib/store";
import { SexPicker } from "@/components/sex-picker";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

/** หน้าตั้งค่าครั้งแรก: กรอกข้อมูลร่างกายเพื่อคิดเป้าแคลอรี่ · ปิดหรือข้าม = ใช้โปรไฟล์ตัวอย่าง */
export function SetupSheet({ todayISO }: { todayISO: ISODate }) {
  const setupDone = useAppStore((s) => s.setupDone);
  const completeSetup = useAppStore((s) => s.completeSetup);
  const [sex, setSex] = React.useState<Sex | null>(null);
  const sexLabelId = React.useId();

  const skip = () => completeSetup(todayISO, null);

  const save = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!sex) return;
    const data = new FormData(e.currentTarget);
    const num = (name: string) => Number(data.get(name)) || 0;
    completeSetup(todayISO, {
      sex,
      age: num("age"),
      heightCm: num("heightCm"),
      weightKg: num("weightKg"),
      bodyFatPct: num("bodyFatPct"),
    });
  };

  return (
    <Sheet open={!setupDone} onOpenChange={(open) => !open && skip()}>
      <SheetContent
        side="bottom"
        className="gap-0 overflow-y-auto"
        // ให้โฟกัสอยู่ที่แผง ไม่ใช่ปุ่มแรก ไม่งั้นปุ่ม "ชาย" จะมีกรอบเหมือนถูกเลือกไว้แล้ว
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
      >
        <SheetHeader>
          <SheetTitle>เริ่มจากข้อมูลของคุณ</SheetTitle>
          <SheetDescription>
            ใช้คิดเป้าแคลอรี่กับโปรตีนต่อวัน เก็บไว้ในเครื่องนี้เท่านั้น ไม่ส่งไปไหน
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={save} className="flex flex-col gap-4 px-4 pb-4">
          <Field>
            <FieldLabel id={sexLabelId}>เพศ</FieldLabel>
            <SexPicker value={sex} onChange={setSex} labelledBy={sexLabelId} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <NumberField name="age" label="อายุ" unit="ปี" min={18} max={100} required />
            <NumberField name="heightCm" label="ส่วนสูง" unit="ซม." min={120} max={230} step="0.1" required />
            <NumberField name="weightKg" label="น้ำหนัก" unit="กก." min={30} max={300} step="0.1" required />
            <NumberField name="bodyFatPct" label="ไขมัน (ถ้ารู้)" unit="%" min={3} max={70} step="0.1" />
          </div>
          <FieldDescription>
            เป้าที่ได้เป็นค่าประมาณสำหรับผู้ใหญ่สุขภาพดีที่อยากลดไขมัน ถ้ามีโรคประจำตัวหรือตั้งครรภ์
            ควรถามหมอก่อน
          </FieldDescription>
          <Button type="submit" size="lg" className="w-full" disabled={!sex}>
            เริ่มใช้งาน
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={skip}
          >
            ข้ามไปก่อน ใช้ข้อมูลตัวอย่าง
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function NumberField({
  name,
  label,
  unit,
  ...input
}: {
  name: string;
  label: string;
  unit: string;
} & Pick<React.ComponentProps<"input">, "min" | "max" | "step" | "required">) {
  const id = React.useId();
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id={id}
          name={name}
          type="number"
          inputMode="decimal"
          className="tabular-nums"
          {...input}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText>{unit}</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
