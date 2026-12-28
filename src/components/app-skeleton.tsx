import { Skeleton } from "@/components/ui/skeleton";
import { Wordmark } from "@/components/wordmark";

/**
 * โครงหน้าระหว่างโหลด state — วาดตามเลย์เอาต์จริงให้หน้าไม่กระโดดตอนโหลดเสร็จ
 * หัวแอป → แถบวัน → บรรทัดวัน → แถวรายการ → แถบเมนูล่าง
 */
export function AppSkeleton() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col" aria-busy="true">
      <div className="px-4">
        <div className="flex h-11 items-center justify-between">
          <Wordmark />
          <Skeleton className="size-6 rounded-full" />
        </div>
        <div className="grid grid-cols-7 gap-1 pb-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
        <Skeleton className="mt-2 h-3.5 w-32" />
        <div className="mt-4 flex flex-col">
          {["w-3/4", "w-2/3", "w-5/6", "w-1/2", "w-2/3"].map((w, i) => (
            <div key={i} className="flex gap-3.5 border-b border-border py-3">
              <Skeleton className="h-4 w-10" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className={`h-3 ${w}`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-background pb-safe">
        <div className="mx-auto grid h-(--bottom-nav-height) max-w-md grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center justify-center gap-1.5">
              <Skeleton className="size-5 rounded-sm" />
              <Skeleton className="h-2 w-8" />
            </div>
          ))}
        </div>
      </div>

      <span role="status" className="sr-only">
        กำลังโหลด…
      </span>
    </div>
  );
}
