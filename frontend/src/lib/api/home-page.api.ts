import "server-only";

import { api } from "@/lib/connection/api-client";

export async function getHomePage() {
  return api.get<HomePageData>("/home-page");
}
