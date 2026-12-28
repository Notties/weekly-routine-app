"use client";

import * as React from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { AlertTriangle, CheckCircle, CloseCircle, InfoCircle } from "reicon-react";

/**
 * Toast สั้น ๆ ไม่ขวางงาน — วางครั้งเดียวที่ root layout แล้วเรียก toast() จาก "sonner"
 * บนมือถือลอยเหนือแถบเมนูล่าง
 */
function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      className="toaster group"
      offset={{ bottom: "var(--toast-offset-bottom)" }}
      mobileOffset={{ bottom: "var(--toast-offset-bottom)" }}
      icons={{
        success: (
          <CheckCircle weight="Filled" className="size-4 text-success-foreground" />
        ),
        info: <InfoCircle weight="Filled" className="size-4 text-info-foreground" />,
        warning: (
          <AlertTriangle weight="Filled" className="size-4 text-warning-foreground" />
        ),
        error: <CloseCircle weight="Filled" className="size-4 text-destructive" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "transparent",
          "--border-radius": "var(--radius-lg)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "font-sans shadow-popover!",
          description: "text-muted-foreground!",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
