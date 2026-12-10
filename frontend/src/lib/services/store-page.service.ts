"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  pageImageSchema,
  storePageSchema,
} from "@/lib/schemas/store-page.schema";

/** Saves a page; the API cleans the HTML to safe tags and returns what it kept */
export const saveStorePageService = adminAction(
  storePageSchema,
  async ({ key, ...data }) =>
    api.put<StorePage>(`/store-pages/${key}`, { json: data }),
);

/** Uploads a picture from the page editor; the editor then puts its URL in the text */
export const uploadPageImageService = adminAction(
  pageImageSchema,
  async ({ file }) => {
    const body = new FormData();
    body.append("file", file);
    return api.post<UploadedImage>("/uploads/images/pages", { body });
  },
);
