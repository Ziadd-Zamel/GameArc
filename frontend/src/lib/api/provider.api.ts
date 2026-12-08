import "server-only";

import { api } from "@/lib/connection/api-client";

export async function getProviders() {
  return api.get<{ data: Provider[] }>("/providers");
}

export async function getProviderById(id: string) {
  return api.get<Provider>(`/providers/${encodeURIComponent(id)}`);
}

/** Our live balance at the provider (read from its API on every call) */
export async function getProviderBalance(id: string) {
  return api.get<ProviderBalances>(
    `/providers/${encodeURIComponent(id)}/balance`,
  );
}

interface GroupsQuery {
  providerId: string;
  page: number;
  per_page: number;
  search?: string;
  /** Only the ones the provider tags as popular or trending */
  popular?: boolean;
}

const groupsQuery = ({
  providerId,
  page,
  per_page,
  search,
  popular,
}: GroupsQuery) => ({
  providerId,
  page,
  limit: per_page,
  search,
  popular: popular ? "true" : undefined,
});

/** A provider's games, each with its package counts */
export async function getProviderGames(query: GroupsQuery) {
  return api.get<Paginated<ProviderGame>>("/topups/games", {
    query: groupsQuery(query),
  });
}

/** A provider's gift card brands, each with its card counts */
export async function getProviderBrands(query: GroupsQuery) {
  return api.get<Paginated<ProviderBrand>>("/gift-cards/brands", {
    query: groupsQuery(query),
  });
}

interface CatalogQuery {
  providerId: string;
  page: number;
  per_page: number;
  search?: string;
}

const catalogQuery = ({
  providerId,
  page,
  per_page,
  search,
}: CatalogQuery) => ({
  providerId,
  page,
  limit: per_page,
  search,
});

/** A provider's top-up packages, optionally of one game and one region */
export async function getProviderTopups({
  gameId,
  region,
  ...query
}: CatalogQuery & { gameId?: string; region?: string }) {
  return api.get<Paginated<ProviderTopup>>("/topups", {
    query: { ...catalogQuery(query), gameId, region },
  });
}

/** The regions one game's packages are sold for (only those with stock), biggest first */
export async function getProviderTopupRegions({
  providerId,
  gameId,
}: {
  providerId: string;
  gameId: string;
}) {
  return api.get<{ data: ProviderRegion[] }>("/topups/regions", {
    query: { providerId, gameId },
  });
}

/** A provider's gift cards, optionally of one brand and one region */
export async function getProviderGiftCards({
  platform,
  regionCode,
  ...query
}: CatalogQuery & { platform?: string; regionCode?: string }) {
  return api.get<Paginated<ProviderGiftCard>>("/gift-cards", {
    query: { ...catalogQuery(query), platform, regionCode },
  });
}

/** The regions one brand's cards are sold for (only those with stock), biggest first */
export async function getProviderRegions({
  providerId,
  platform,
}: {
  providerId: string;
  platform: string;
}) {
  return api.get<{ data: ProviderRegion[] }>("/gift-cards/regions", {
    query: { providerId, platform },
  });
}
