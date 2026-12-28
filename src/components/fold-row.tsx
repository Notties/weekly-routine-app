"use client";

import * as React from "react";
import { ChevronRight } from "reicon-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

/**
 * แถวพับ: ลูกศรขวา (หมุน 90° เมื่อเปิด) + ชื่อ + ตัวเลขสรุปชิดขวา
 * แตะทั้งแถวเพื่อกาง/พับเนื้อหาด้านล่าง
 */
export function FoldRow({
  title,
  meta,
  icon,
  defaultOpen,
  children,
  className,
}: {
  title: React.ReactNode;
  meta?: React.ReactNode;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Collapsible
      defaultOpen={defaultOpen}
      className={cn("border-b border-border", className)}
    >
      <CollapsibleTrigger className="group/fold flex w-full items-center gap-2 rounded-sm py-3.5 text-left text-base font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <ChevronRight className="size-4 shrink-0 text-icon transition-transform duration-fast ease-smooth-out group-data-[state=open]/fold:rotate-90" />
        {icon}
        <span className="min-w-0 flex-1">{title}</span>
        {meta && (
          <span className="shrink-0 text-sm font-normal text-muted-foreground tabular-nums">
            {meta}
          </span>
        )}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="pb-4">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
