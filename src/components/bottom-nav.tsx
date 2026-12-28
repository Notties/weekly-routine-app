"use client";

import { NAV_ITEMS, type TabKey } from "@/components/nav-items";
import { cn } from "@/lib/utils";

/**
 * แถบเมนูล่าง — สลับหน้าได้ในแตะเดียวด้วยนิ้วโป้ง
 * หน้าปัจจุบัน: ไอคอนแบบเติม + ตัวอักษรเข้ม (ไม่ใช้สี accent ตามสเปก)
 */
export function BottomNav({
  active,
  onNavigate,
  className,
}: {
  active: TabKey;
  onNavigate: (tab: TabKey) => void;
  className?: string;
}) {
  return (
    <nav
      aria-label="เมนูหลัก"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pb-safe",
        className
      )}
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {NAV_ITEMS.map(({ value, label, Icon }) => {
          const current = value === active;
          return (
            <li key={value}>
              <button
                type="button"
                aria-current={current ? "page" : undefined}
                onClick={() => onNavigate(value)}
                className={cn(
                  "flex h-(--bottom-nav-height) w-full flex-col items-center justify-center gap-1 outline-none",
                  "text-2xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                  current ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <Icon
                  weight={current ? "Filled" : "Outline"}
                  className={cn("size-5", current ? "text-foreground" : "text-icon")}
                />
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
