"use client";

import * as React from "react";
import { PickView } from "@/components/views/pick-view";
import { PlanView } from "@/components/views/plan-view";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type MenuTab = "week" | "pick";

/** หน้าเมนู: สัปดาห์นี้ (แผน 7 วัน + สิ่งที่ควรปรับ) / เลือกเมนู (ตะกร้าเมนูจากคลังทั้งหมด) */
export function MenuView() {
  const [tab, setTab] = React.useState<MenuTab>("week");
  const go = (next: MenuTab) => {
    setTab(next);
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  };
  return (
    <Tabs value={tab} onValueChange={(v) => go(v as MenuTab)} className="mt-2 gap-3">
      <TabsList className="w-full">
        <TabsTrigger value="week">สัปดาห์นี้</TabsTrigger>
        <TabsTrigger value="pick">เลือกเมนู</TabsTrigger>
      </TabsList>
      <TabsContent value="week">
        <PlanView onGoPick={() => go("pick")} />
      </TabsContent>
      <TabsContent value="pick">
        <PickView onGoWeek={() => go("week")} />
      </TabsContent>
    </Tabs>
  );
}
