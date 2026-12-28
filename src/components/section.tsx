import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * ส่วนของหน้าแบบลิสต์เรียบ: h2 ไม่มีเส้นใต้ · ตัวเลข/ปุ่มชิดขวา · คำอธิบาย (ถ้ามี) · เนื้อหา
 */
export function Section({
  title,
  description,
  action,
  children,
  className,
  id,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** ตัวเลข/ปุ่มชิดขวาในแถวหัวข้อ */
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("mt-8", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {action && (
          <div className="shrink-0 text-sm text-muted-foreground tabular-nums">
            {action}
          </div>
        )}
      </div>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      <div className="mt-2">{children}</div>
    </section>
  );
}
