import * as React from "react";

import { cn } from "@/lib/utils";

/** ช่องกรอกข้อความ พื้นเทาอ่อน ขอบบาง โฟกัสเป็นขอบ accent 2px */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-7 w-full min-w-0 rounded-md border border-input bg-input-background px-2.5 py-1 text-base text-foreground outline-none pointer-coarse:h-10 md:text-sm",
        "transition-[color,box-shadow,border-color] placeholder:text-muted-foreground",
        "file:inline-flex file:h-5 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        "focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring",
        "aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
