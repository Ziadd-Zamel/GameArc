"use client";

import { useTheme } from "next-themes";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * Toast engine only: queues, stacks, swipes and animates. The toast itself is
 * components/ui/toast.tsx; call `toast` from there, never from "sonner".
 */
const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      gap={10}
      style={{ "--width": "400px" } as CSSProperties}
      toastOptions={{ unstyled: true }}
      {...props}
    />
  );
};

export { Toaster };
