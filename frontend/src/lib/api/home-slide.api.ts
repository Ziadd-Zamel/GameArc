import "server-only";

import { api } from "@/lib/connection/api-client";

export async function getHomeSlides() {
  return api.get<HomeSlide[]>("/home-slides");
}
