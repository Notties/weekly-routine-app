"use client";

import * as React from "react";
import type { ShopItem } from "@/data/types";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { baht } from "@/lib/format";
import { shopQtyText } from "@/lib/shopping";

/** แถวรายการซื้อ: ติ๊ก | emoji | ชื่อ + รายละเอียด | ราคา — แตะทั้งแถวเพื่อติ๊ก */
export function ShopItemRow({
  item,
  checked,
  onToggle,
}: {
  item: ShopItem;
  checked: boolean;
  onToggle: (checked: boolean) => void;
}) {
  const id = React.useId();
  return (
    <div className="flex items-start gap-3 border-b border-border py-3 last:border-0">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onToggle(v === true)}
        className="mt-1"
      />
      <label
        htmlFor={id}
        className="flex min-w-0 flex-1 cursor-pointer items-start gap-3"
      >
        {item.emoji && (
          <span
            aria-hidden="true"
            className={cn(
              "pt-0.5 text-xl leading-none transition-opacity",
              checked && "opacity-50"
            )}
          >
            {item.emoji}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block text-base",
              checked && "text-muted-foreground line-through"
            )}
          >
            {item.name}
          </span>
          <span className="line-clamp-2 text-xs text-muted-foreground">
            {shopQtyText(item)}
          </span>
        </span>
        <span
          className={cn(
            "shrink-0 pt-px text-sm font-medium tabular-nums",
            checked && "text-muted-foreground line-through"
          )}
        >
          {baht(item.price)}
        </span>
      </label>
    </div>
  );
}
