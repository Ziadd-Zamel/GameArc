"use client";

import { cn } from "cn";

import { useShopper } from "@/hooks/use-session";

/* The customer's initial; until the browser knows the customer, the one the server left in the cookie (--shopper). */
export default function ShopperInitial({ className }: { className?: string }) {
  const user = useShopper();
  const initial = user && [...(user.name?.trim() || user.email).toUpperCase()][0];
  return (
    <span aria-hidden className={cn(!initial && "before:content-(--shopper)", className)}>
      {initial}
    </span>
  );
}
