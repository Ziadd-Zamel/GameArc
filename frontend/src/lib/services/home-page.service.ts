"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  createHomeFaqSchema,
  homeFaqIdSchema,
  homeSectionSchema,
  homeSeoSchema,
  sortHomeFaqsSchema,
  updateHomeFaqSchema,
} from "@/lib/schemas/home-page.schema";

/** Saves a section's picks in order and whether it shows */
export const saveHomeSectionService = adminAction(
  homeSectionSchema,
  async ({ key, ...data }) =>
    api.put<HomeSection>(`/home-page/sections/${key}`, { json: data }),
);

export const saveHomeSeoService = adminAction(homeSeoSchema, async (data) =>
  api.put<HomeSeo>("/home-page/seo", { json: data }),
);

export const createHomeFaqService = adminAction(
  createHomeFaqSchema,
  async (data) => api.post<HomeFaq>("/home-page/faqs", { json: data }),
);

export const updateHomeFaqService = adminAction(
  updateHomeFaqSchema,
  async ({ id, ...data }) =>
    api.patch<HomeFaq>(`/home-page/faqs/${id}`, { json: data }),
);

export const deleteHomeFaqService = adminAction(
  homeFaqIdSchema,
  async ({ id }) => api.delete(`/home-page/faqs/${id}`),
);

export const sortHomeFaqsService = adminAction(
  sortHomeFaqsSchema,
  async (data) => api.put<HomeFaq[]>("/home-page/faqs/sort", { json: data }),
);
