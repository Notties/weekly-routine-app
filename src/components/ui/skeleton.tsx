import { cn } from "@/lib/utils";

/** โครงที่กะพริบระหว่างโหลด — กำหนดขนาดผ่าน className */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-skeleton rounded-md bg-accent", className)}
      {...props}
    />
  );
}

export { Skeleton };
