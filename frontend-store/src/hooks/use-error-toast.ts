"use client";

import * as React from "react";
import type { ExternalToast } from "sonner";

import { toast } from "@/components/ui/sonner";

/**
 * Shows a request's failure once, as an error toast: the API's answers are never a box inside the page.
 * `text` is null to skip it (no error, or this one isn't for a toast). The same error object is shown only once,
 * however often the component renders.
 */
export function useErrorToast(error: unknown, text: string | null, options?: ExternalToast) {
  const shown = React.useRef<unknown>(null);
  const latest = React.useRef(options);
  React.useEffect(() => {
    latest.current = options;
  });
  React.useEffect(() => {
    if (!error || !text || shown.current === error) return;
    shown.current = error;
    toast.error(text, latest.current);
  }, [error, text]);
}
