"use client";

import { useErrorToast } from "@/hooks";

export default function HomeReadToast({ message }: { message: string }) {
  useErrorToast(message, message);
  return null;
}
