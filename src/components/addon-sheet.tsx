"use client";

import { X } from "reicon-react";
import { toast } from "sonner";
import { addons } from "@/data/addons";
import type { Addon } from "@/data/addons";
import type { DayKey } from "@/data/types";
import { addonMacros } from "@/lib/addons";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

/** แถวของเติมที่ใส่ไว้ในวันนั้น — กด X เพื่อเอาออก (มี toast ย้อนกลับ) */
export function AddonRow({
  addon,
  day,
  className,
}: {
  addon: Addon;
  day: DayKey;
  className?: string;
}) {
  const addAddon = useAppStore((s) => s.addAddon);
  const removeAddon = useAppStore((s) => s.removeAddon);
  const m = addonMacros(addon);

  const remove = () => {
    removeAddon(day, addon.id);
    toast.success(`เอา${addon.name}ออกแล้ว`, {
      duration: 8000,
      action: { label: "ย้อนกลับ", onClick: () => addAddon(day, addon.id) },
    });
  };

  return (
    <div className={cn("flex items-start gap-3 border-b border-border py-2.5", className)}>
      <span aria-hidden="true" className="text-lg">
        {addon.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-foreground">
          {addon.name}
          <span className="ml-1.5 text-xs font-normal text-muted-foreground">ของเติม</span>
        </span>
        <span className="block text-xs text-muted-foreground tabular-nums">
          {m.kcal} kcal · โปรตีน {m.protein} g · {addon.how}
        </span>
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={remove}
        aria-label={`เอา${addon.name}ออก`}
      >
        <X />
      </Button>
    </div>
  );
}

/** แผ่นเลือกของเติมให้วันหนึ่ง — แตะแล้วเติมทันที ปิดแผ่น และขึ้น toast ให้ย้อนกลับได้ */
export function AddonSheet({
  open,
  onOpenChange,
  day,
  dayLabel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  day: DayKey;
  dayLabel: string;
}) {
  const addAddon = useAppStore((s) => s.addAddon);
  const removeAddon = useAppStore((s) => s.removeAddon);

  const choose = (addon: Addon) => {
    addAddon(day, addon.id);
    onOpenChange(false);
    toast.success(`เติม${addon.name} วัน${dayLabel}แล้ว`, {
      duration: 8000,
      action: { label: "ย้อนกลับ", onClick: () => removeAddon(day, addon.id) },
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="gap-0">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SheetHeader>
            <SheetTitle>เติมของ · วัน{dayLabel}</SheetTitle>
            <SheetDescription>
              ของกินง่าย ไม่ต้องทำเพิ่ม เติมแล้วนับรวมในวันนั้นและรายการซื้อให้เลย
            </SheetDescription>
          </SheetHeader>
          <ul className="flex flex-col gap-px px-4 pb-4">
            {addons.map((a) => {
              const m = addonMacros(a);
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => choose(a)}
                    className="flex w-full items-start gap-3 rounded-md px-1 py-2.5 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span aria-hidden="true" className="text-lg">
                      {a.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-foreground">{a.name}</span>
                      <span className="block text-xs text-muted-foreground tabular-nums">
                        {m.kcal} kcal · โปรตีน {m.protein} g
                      </span>
                      <span className="block text-xs text-muted-foreground">{a.how}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}
