"use client";

import * as React from "react";
import { ChevronRight, Cookie, Plus } from "reicon-react";
import { IconTile } from "@/components/menu-visuals";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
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
  SheetTrigger,
} from "@/components/ui/sheet";

/** การ์ด "กินนอกแผน" → เปิดแผงจากล่างจอให้กรอกแคลอรี่กับโปรตีน */
export function ExtraFoodRow({
  extra,
  onAdd,
  onClear,
}: {
  extra?: { kcal: number; protein: number };
  onAdd: (kcal: number, protein: number) => void;
  onClear: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [kcal, setKcal] = React.useState("");
  const [protein, setProtein] = React.useState("");
  const kcalId = React.useId();
  const proteinId = React.useId();
  const has = !!extra && (extra.kcal > 0 || extra.protein > 0);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const k = parseFloat(kcal) || 0;
    const p = parseFloat(protein) || 0;
    if (k <= 0 && p <= 0) return;
    onAdd(k, p);
    setKcal("");
    setProtein("");
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-border bg-background p-3 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IconTile icon={has ? Cookie : Plus} tone={has ? "orange" : "gray"} size="lg" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-foreground">กินนอกแผน</span>
            <span className="block text-xs text-muted-foreground tabular-nums">
              {has ? `+${extra!.kcal} kcal · โปรตีน ${extra!.protein} g` : "กินอะไรเพิ่ม ใส่ไว้ตรงนี้"}
            </span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-icon" />
        </button>
      </SheetTrigger>

      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>กินนอกแผนวันนี้</SheetTitle>
          <SheetDescription className="tabular-nums">
            {has
              ? `เพิ่มแล้ว ${extra!.kcal} kcal · โปรตีน ${extra!.protein} g`
              : "ใส่คร่าว ๆ ก็พอ ยอดของวันจะได้ตรงขึ้น"}
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={add} className="flex flex-col gap-3 px-4 pb-4">
          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor={kcalId}>แคลอรี่</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id={kcalId}
                  type="number"
                  inputMode="numeric"
                  value={kcal}
                  onChange={(e) => setKcal(e.target.value)}
                  placeholder="0"
                  className="tabular-nums"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>kcal</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel htmlFor={proteinId}>โปรตีน</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id={proteinId}
                  type="number"
                  inputMode="numeric"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  placeholder="0"
                  className="tabular-nums"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>g</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </div>
          <Button type="submit" size="lg" className="w-full">
            <Plus data-icon="inline-start" />
            เพิ่ม
          </Button>
          {has && (
            <Button
              type="button"
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => {
                onClear();
                setOpen(false);
              }}
            >
              ลบที่ใส่ไว้วันนี้
            </Button>
          )}
        </form>
      </SheetContent>
    </Sheet>
  );
}
