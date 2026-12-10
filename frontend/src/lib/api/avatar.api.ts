import "server-only";

import { api } from "@/lib/connection/api-client";

export async function getAvatars({
  page = 1,
  per_page = 50,
  status,
}: { page?: number; per_page?: number; status?: AvatarStatus } = {}) {
  return api.get<Paginated<Avatar>>("/avatars", {
    query: {
      page,
      limit: per_page,
      isActive:
        status === "active"
          ? "true"
          : status === "inactive"
            ? "false"
            : undefined,
    },
  });
}
