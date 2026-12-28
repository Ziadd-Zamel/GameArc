"use client";

import * as React from "react";
import dynamic from "next/dynamic";

import { afterLoad } from "@/lib/utils/after-load";

const Toaster = dynamic(() => import("@/components/ui/sonner").then((m) => m.Toaster), { ssr: false });

/** The kit's Toaster, added once the page has loaded. A toast sent before that is not lost: Sonner shows it then */
export default function LazyToaster(props: React.ComponentProps<typeof Toaster>) {
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => afterLoad(() => setReady(true)), []);
  return ready ? <Toaster {...props} /> : null;
}
