import type { BadgeVariant } from "@/components/ui/badge";
import type { StatusType } from "./status-badge";

export function getStatusBadgeVariant(status: StatusType): BadgeVariant {
  const map: Record<StatusType, BadgeVariant> = {
    success: "success",
    error: "error",
    pending: "warning",
    cancelled: "error",
    default: "neutral",
  };

  return map[status];
}
