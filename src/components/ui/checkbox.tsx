"use client";

import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/**
 * กล่อง 16px เติมสี accent เมื่อติ๊ก
 * Motion: กล่องเติมสี 150ms → เส้นติ๊กวาดตัวเอง 350ms · เอาติ๊กออกลบเส้น 150ms
 */
function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-icon bg-background outline-none pointer-coarse:size-5",
        "transition-colors duration-quick ease-smooth-out",
        "after:absolute after:-inset-x-3 after:-inset-y-2",
        "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-checked:hover:bg-primary-hover",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        forceMount
        data-slot="checkbox-indicator"
        className="group/indicator grid place-content-center text-current"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-3 pointer-coarse:size-3.5"
        >
          <path
            d="M5 12.5 9.5 17 19 7.5"
            pathLength={1}
            className={cn(
              "[stroke-dasharray:1] [stroke-dashoffset:1]",
              "transition-[stroke-dashoffset] duration-quick ease-smooth-out",
              "group-data-[state=checked]/indicator:[stroke-dashoffset:0] group-data-[state=checked]/indicator:delay-(--duration-quick) group-data-[state=checked]/indicator:duration-medium"
            )}
          />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
