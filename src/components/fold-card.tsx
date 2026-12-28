"use client";

import type * as React from "react";
import { ChevronDown } from "reicon-react";
import { IconTile, type Tone } from "@/components/menu-visuals";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

/**
 * การ์ดพับได้: กล่องไอคอน + ชื่อ + ตัวเลขสรุปชิดขวา + ลูกศร
 * แตะทั้งหัวการ์ดเพื่อกาง/พับเนื้อหา — ใช้แทน FoldRow ในหน้าที่จัดเป็นการ์ด
 */
export function FoldCard({
  icon,
  tone = "gray",
  title,
  meta,
  defaultOpen,
  children,
  className,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  tone?: Tone;
  title: React.ReactNode;
  meta?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Collapsible
      defaultOpen={defaultOpen}
      className={cn("rounded-xl border border-border bg-background", className)}
    >
      <CollapsibleTrigger className="group/fc flex w-full items-center gap-3 rounded-xl p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {icon && <IconTile icon={icon} tone={tone} />}
        <span className="min-w-0 flex-1 text-sm font-medium text-foreground">{title}</span>
        {meta && (
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{meta}</span>
        )}
        <ChevronDown className="size-4 shrink-0 text-icon transition-transform duration-fast ease-smooth-out group-data-[state=open]/fc:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="border-t border-border p-3">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
