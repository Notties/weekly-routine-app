"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-[orientation=horizontal]:flex-col",
        className
      )}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "group/tabs-list relative inline-flex w-fit items-center text-muted-foreground group-data-[orientation=horizontal]/tabs:h-8 group-data-[orientation=horizontal]/tabs:pointer-coarse:h-10 group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col",
  {
    variants: {
      variant: {
        default: "justify-center rounded-lg bg-secondary p-0.5",
        line: "gap-1 border-b border-border",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

type Indicator = { x: number; w: number; animate: boolean };

/**
 * รายการแท็บ — ตัวชี้ (pill หรือขีดเส้นใต้) ตัวเดียวเลื่อนไปที่แท็บที่เลือกใน 250ms
 * ตอนย่อ/ขยายจอ ตัวชี้ขยับตามโดยไม่มี transition
 */
function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = React.useState<Indicator | null>(null);

  React.useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    let measured = false;
    const measure = (animate: boolean) => {
      const active = list.querySelector<HTMLElement>(
        '[role="tab"][data-state="active"]'
      );
      if (!active) {
        setIndicator(null);
        return;
      }
      setIndicator({
        x: active.offsetLeft,
        w: active.offsetWidth,
        animate: animate && measured,
      });
      measured = true;
    };
    measure(false);
    const mutations = new MutationObserver(() => measure(true));
    mutations.observe(list, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-state"],
    });
    const resize = new ResizeObserver(() => measure(false));
    resize.observe(list);
    return () => {
      mutations.disconnect();
      resize.disconnect();
    };
  }, []);

  return (
    <TabsPrimitive.List
      ref={ref}
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {indicator && (
        <span
          aria-hidden="true"
          data-slot="tabs-indicator"
          className={cn(
            "pointer-events-none absolute left-0",
            variant === "line"
              ? "-bottom-px h-0.5 bg-foreground"
              : "inset-y-0.5 rounded-md bg-background shadow-[0_1px_2px_rgba(15,15,15,0.1),0_0_0_1px_rgba(15,15,15,0.04)]",
            indicator.animate &&
              "transition-[translate,width] duration-fast ease-smooth-out"
          )}
          style={{ translate: `${indicator.x}px 0`, width: indicator.w }}
        />
      )}
      {children}
    </TabsPrimitive.List>
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative z-10 inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none",
        "transition-colors duration-fast hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:opacity-40 data-active:text-foreground",
        "group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start",
        "has-data-[icon=inline-start]:pl-1.5 has-data-[icon=inline-end]:pr-1.5",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
