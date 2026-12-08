"use client";

import { useLocale } from "next-intl";
import { Toaster } from "@/components/ui/sonner";
import { isRtl } from "@/i18n/routing";

/** All feedback (success and errors) goes through this toaster: no inline error boxes. */
export default function AppToaster() {
  const rtl = isRtl(useLocale());

  return <Toaster dir={rtl ? "rtl" : "ltr"} position="top-center" duration={4000} closeButton />;
}
