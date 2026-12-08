"use server";

import { adminAction } from "@/lib/connection/admin-action";
import { api } from "@/lib/connection/api-client";
import {
  addProductRegionSchema,
  createPackageSchema,
  packageIdSchema,
  productRegionIdSchema,
  productRegionImageSchema,
  saveGroupsSchema,
  searchOffersSchema,
  sortPackagesSchema,
  togglePackageSchema,
  toggleProductRegionSchema,
  updatePackageSchema,
} from "@/lib/schemas/product-package.schema";

const base = (productId: string) => `/products/${productId}`;

// --- Regions ---

export const addProductRegionService = adminAction(
  addProductRegionSchema,
  async ({ productId, regionId }) =>
    api.post<{ id: string }>(`${base(productId)}/regions`, {
      json: { regionId },
    }),
);

export const toggleProductRegionService = adminAction(
  toggleProductRegionSchema,
  async ({ productId, linkId, isActive }) =>
    api.patch(`${base(productId)}/regions/${linkId}`, { json: { isActive } }),
);

export const setProductRegionImageService = adminAction(
  productRegionImageSchema,
  async ({ productId, linkId, imagePath }) =>
    api.patch(`${base(productId)}/regions/${linkId}`, { json: { imagePath } }),
);

// Removes the region with its packages
export const removeProductRegionService = adminAction(
  productRegionIdSchema,
  async ({ productId, linkId }) =>
    api.delete(`${base(productId)}/regions/${linkId}`),
);

// --- Package groups: the whole list, top first ---

export const saveGroupsService = adminAction(
  saveGroupsSchema,
  async ({ productId, groups }) =>
    api.put(`${base(productId)}/groups`, { json: { groups } }),
);

// --- Packages ---

export const createPackageService = adminAction(
  createPackageSchema,
  async ({ productId, linkId, ...data }) =>
    api.post<{ id: string }>(`${base(productId)}/regions/${linkId}/packages`, {
      json: data,
    }),
);

export const updatePackageService = adminAction(
  updatePackageSchema,
  async ({ productId, packageId, ...data }) =>
    api.patch(`${base(productId)}/packages/${packageId}`, { json: data }),
);

export const togglePackageService = adminAction(
  togglePackageSchema,
  async ({ productId, packageId, isActive }) =>
    api.patch(`${base(productId)}/packages/${packageId}`, {
      json: { isActive },
    }),
);

export const deletePackageService = adminAction(
  packageIdSchema,
  async ({ productId, packageId }) =>
    api.delete(`${base(productId)}/packages/${packageId}`),
);

export const sortPackagesService = adminAction(
  sortPackagesSchema,
  async ({ productId, linkId, ids }) =>
    api.put(`${base(productId)}/regions/${linkId}/packages/sort`, {
      json: { ids },
    }),
);

/** Provider items to link to a package; a read, so the page isn't refreshed */
export const searchOffersService = adminAction(
  searchOffersSchema,
  async ({ productId, search, regionCode, inStock }) =>
    api.get<{ items: PackageOfferResult[]; total: number }>(
      `${base(productId)}/offers`,
      {
        query: {
          search,
          regionCode,
          inStock: inStock ? "true" : "false",
        },
      },
    ),
  { readOnly: true },
);
