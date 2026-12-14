"use client";

import { useEffect, useState } from "react";

/** The value, once it has stopped changing for `delay` ms (live search waits for the customer to pause) */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
