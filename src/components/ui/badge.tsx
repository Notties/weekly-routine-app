import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "inline-flex h-4.5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-sm px-1.5 text-2xs font-medium whitespace-nowrap",
    "has-data-[icon=inline-start]:pl-1 has-data-[icon=inline-end]:pr-1",
    "[&>svg]:pointer-events-none [&>svg]:size-3!",
    "outline-none focus-visible:ring-2 focus-visible:ring-ring [a&]:transition-[filter] [a&]:hover:brightness-95",
  ],
  {
    variants: {
      variant: {
        default: "bg-subtle text-subtle-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        solid: "bg-primary text-primary-foreground",
        info: "bg-info text-info-foreground",
        success: "bg-success text-tag-green-foreground",
        warning: "bg-warning text-tag-orange-foreground",
        destructive: "bg-destructive/10 text-destructive",
        outline:
          "border border-input text-muted-foreground [a&]:hover:bg-accent",
        gray: "bg-tag-gray text-tag-gray-foreground",
        brown: "bg-tag-brown text-tag-brown-foreground",
        orange: "bg-tag-orange text-tag-orange-foreground",
        yellow: "bg-tag-yellow text-tag-yellow-foreground",
        green: "bg-tag-green text-tag-green-foreground",
        blue: "bg-tag-blue text-tag-blue-foreground",
        purple: "bg-tag-purple text-tag-purple-foreground",
        pink: "bg-tag-pink text-tag-pink-foreground",
        red: "bg-tag-red text-tag-red-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

/** จุดสถานะสีเดียวกับตัวอักษรของ badge */
function BadgeDot({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="badge-dot"
      aria-hidden="true"
      className={cn("size-1.5 shrink-0 rounded-full bg-current", className)}
      {...props}
    />
  );
}

export { Badge, BadgeDot, badgeVariants };
