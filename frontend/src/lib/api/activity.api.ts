import "server-only";

import { api } from "@/lib/connection/api-client";

export const ACTIVITY_AREAS: ActivityArea[] = [
  "ORDER",
  "PAYMENT",
  "PROVIDER",
  "CATALOG",
  "CUSTOMER",
  "STORE",
  "SETTINGS",
  "ACCOUNT",
];
export const ACTIVITY_LEVELS: ActivityLevel[] = ["INFO", "WARNING", "ERROR"];

interface ActivityQuery {
  page: number;
  per_page: number;
  search?: string;
  area?: ActivityArea;
  level?: ActivityLevel;
  by?: "person" | "system";
}

export async function getActivity({
  page,
  per_page,
  search,
  area,
  level,
  by,
}: ActivityQuery) {
  return api.get<ActivityPage>("/activity", {
    query: {
      page,
      limit: per_page,
      search,
      area,
      level,
      byPerson: by ? String(by === "person") : undefined,
    },
  });
}
