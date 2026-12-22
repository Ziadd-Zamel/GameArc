"use client";

import * as React from "react";

import { toast } from "@/components/ui/sonner";

/**
 * Shows a request's failure once, as an error toast of one short line: the API's answers are never a box inside the
 * page. `text` is null to skip it (no error, or this one isn't for a toast). The same error object is shown only once,
 * however often the component renders.
 */
export function useErrorToast(error: unknown, text: string | null) {
  const shown = React.useRef<unknown>(null);
  React.useEffect(() => {
    if (!error || !text || shown.current === error) return;
    shown.current = error;
    toast.error(text);
  }, [error, text]);
}
