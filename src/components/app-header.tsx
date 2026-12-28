"use client";

import * as React from "react";
import { ChevronLeft } from "reicon-react";
import { ProfileAvatar } from "@/components/profile-avatar";
import { Button } from "@/components/ui/button";

/**
 * แถบบนแบบติดบน (ไม่มีเส้นใต้ เนื้อหาเลื่อนลอดได้)
 * ชื่อหน้า (h1) + ปุ่มโปรไฟล์ · หรือปุ่มกลับ + ชื่อหน้า เมื่อส่ง onBack
 * children = แถบเลือกวัน (เฉพาะหน้าที่ผูกกับวัน)
 */
export function AppHeader({
  title,
  onOpenProfile,
  onBack,
  children,
}: {
  title: string;
  onOpenProfile?: () => void;
  onBack?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="sticky top-0 z-30 bg-background pt-safe">
      <div className="flex h-11 items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-1">
          {onBack && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="กลับ"
              onClick={onBack}
              className="-ml-2.5 text-icon hover:text-foreground"
            >
              <ChevronLeft className="size-5" />
            </Button>
          )}
          <h1 className="truncate text-xl font-semibold text-foreground">
            {title}
          </h1>
        </div>
        {!onBack && onOpenProfile && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="โปรไฟล์ของฉัน"
            onClick={onOpenProfile}
            className="-mr-1.5 rounded-full"
          >
            <ProfileAvatar size="sm" />
          </Button>
        )}
      </div>
      {children && <div className="px-4 pb-2">{children}</div>}
    </div>
  );
}
