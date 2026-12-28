"use client";

import * as React from "react";
import { toast } from "sonner";
import { menuSets, week } from "@/data";
import {
  STARTER_SET_ID,
  getMenuSet,
  manualChanges,
  setSummary,
  setTier,
} from "@/lib/menu-sets";
import { useAppStore } from "@/lib/store";
import { MenuSetRow } from "@/components/menu-set-row";
import { MenuSetSheet } from "@/components/menu-set-sheet";
import { Section } from "@/components/section";

export function MenuSetsView({ onApplied }: { onApplied?: () => void } = {}) {
  const swaps = useAppStore((s) => s.swaps);
  const activeSetId = useAppStore((s) => s.activeSetId);
  const applySet = useAppStore((s) => s.applySet);
  const restorePlan = useAppStore((s) => s.restorePlan);

  // เก็บ id ไว้แม้ปิดแผ่น เพื่อให้แอนิเมชันปิดยังมีเนื้อหา
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);

  const summaries = React.useMemo(
    () => new Map(menuSets.map((s) => [s.id, setSummary(s, week)])),
    []
  );
  const starterCost = summaries.get(STARTER_SET_ID)?.weeklyCost ?? 0;

  const activeSet = getMenuSet(activeSetId) ?? menuSets[0];
  const others = menuSets.filter((s) => s.id !== activeSet.id);
  const manual = manualChanges(activeSet, week, swaps);
  const selected = selectedId ? getMenuSet(selectedId) : undefined;

  const openSet = (id: string) => {
    setSelectedId(id);
    setOpen(true);
  };

  const apply = () => {
    if (!selected) return;
    const prev = applySet(selected.id);
    setOpen(false);
    onApplied?.();
    toast.success(`ใช้ชุด${selected.name}แล้ว`, {
      duration: 10000,
      action: { label: "ย้อนกลับ", onClick: () => restorePlan(prev) },
    });
  };

  const renderRow = (id: string, isActive: boolean) => {
    const set = getMenuSet(id)!;
    const summary = summaries.get(id)!;
    return (
      <MenuSetRow
        key={id}
        set={set}
        cost={summary.weeklyCost}
        avgProtein={summary.avgProtein}
        tier={setTier(summary.weeklyCost, starterCost)}
        active={isActive}
        manual={isActive ? manual : 0}
        onOpen={() => openSet(id)}
      />
    );
  };

  return (
    <>
      <p className="mt-2 mb-2 text-sm font-medium text-muted-foreground">
        กำลังใช้
      </p>
      {renderRow(activeSet.id, true)}

      <Section title="ชุดอื่น" action={`${others.length} ชุด`}>
        {others.map((s) => renderRow(s.id, false))}
      </Section>

      {selected && (
        <MenuSetSheet
          set={selected}
          open={open}
          onOpenChange={setOpen}
          onApply={apply}
        />
      )}
    </>
  );
}
