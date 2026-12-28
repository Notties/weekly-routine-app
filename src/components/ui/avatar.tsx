import * as React from "react";

import { cn } from "@/lib/utils";

/** กลมสำหรับคน · เหลี่ยม (rounded-sm) สำหรับ workspace — ลูกใช้รัศมีตาม root */
function Avatar({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"span"> & {
  size?: "xs" | "sm" | "default" | "lg";
}) {
  return (
    <span
      data-slot="avatar"
      data-size={size}
      className={cn(
        "group/avatar relative flex shrink-0 overflow-hidden rounded-full select-none",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-foreground/5",
        "data-[size=xs]:size-5 data-[size=sm]:size-6 data-[size=default]:size-8 data-[size=lg]:size-10",
        className
      )}
      {...props}
    />
  );
}

function AvatarFallback({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-[inherit] bg-secondary font-medium text-muted-foreground",
        "text-sm group-data-[size=xs]/avatar:text-2xs group-data-[size=sm]/avatar:text-xs",
        "[&_svg:not([class*='size-'])]:size-[55%]",
        className
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarFallback };
