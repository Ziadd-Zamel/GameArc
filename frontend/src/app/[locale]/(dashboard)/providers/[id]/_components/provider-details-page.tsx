import { PageErrorState } from "@/components/shared/page-states";
import { TableErrorState } from "@/components/shared/table/table-states";
import {
  getProviderBalance,
  getProviderBrands,
  getProviderById,
  getProviderGames,
  getProviderGiftCards,
  getProviderRegions,
  getProviderTopupRegions,
  getProviderTopups,
} from "@/lib/api/provider.api";
import { getExchangeRates } from "@/lib/api/exchange-rate.api";
import { getZones } from "@/lib/api/zone.api";
import catchError from "@/lib/utils/catch-error";
import ProviderDetails from "./provider-details";
import { getRegionLabeler } from "./region-names";

// Games / brands shown per page in the side list
const GROUPS_PER_PAGE = 30;

interface ProviderDetailsPageProps {
  id: string | null;
  tab: ProviderCatalogTab;
  /** Selected game id (top-ups) or brand name (gift cards) */
  group?: string;
  groupSearch?: string;
  /** Only the games / brands the provider tags as popular or trending */
  popularOnly: boolean;
  /** Selected region of the picked brand (gift cards: code) or game (top-ups: name) */
  region?: string;
  groupPage: number;
  page: number;
  per_page: number;
  search?: string;
}

export default async function ProviderDetailsPage({
  id,
  tab,
  group,
  groupSearch,
  popularOnly,
  region,
  groupPage,
  page,
  per_page,
  search,
}: ProviderDetailsPageProps) {
  if (!id) return <PageErrorState backHref="/providers" />;

  // Prices are also shown in the main zone's currency (the first active zone, e.g. Egypt → EGP).
  // Optional: without zones or rates the page still shows the provider's own prices.
  // The balance is read live from the provider; a failure only shows in its card
  const [[zones], [rates], [balance, balanceError]] = await Promise.all([
    catchError(() => getZones({ status: "active" })),
    catchError(() => getExchangeRates()),
    catchError(() => getProviderBalance(id)),
  ]);
  const mainZone = zones?.data[0];
  const zone: ZonePricing | null = mainZone && rates ? { currency: mainZone.currencyCode, rates } : null;

  const groupsQuery = {
    providerId: id,
    page: groupPage,
    per_page: GROUPS_PER_PAGE,
    search: groupSearch,
    popular: popularOnly,
  };
  const itemsQuery = { providerId: id, page, per_page, search };
  const pagination = { currentPage: page, limit: per_page };

  if (tab === "gift-cards") {
    const [[provider, providerError], [brands, brandsError]] = await Promise.all([
      catchError(() => getProviderById(id)),
      catchError(() => getProviderBrands(groupsQuery)),
    ]);
    if (providerError !== null) return <PageErrorState error={providerError} backHref="/providers" />;
    if (brandsError !== null) return <TableErrorState error={brandsError} />;

    // Nothing picked yet: open the first brand of the list
    const platform = group ?? brands.data[0]?.platform;
    const [regionsResult, regionsError] = platform
      ? await catchError(() => getProviderRegions({ providerId: id, platform }))
      : [null, null];
    if (regionsError !== null) return <TableErrorState error={regionsError} />;
    const regions = await labelRegions(regionsResult?.data ?? []);

    // A brand's regions come first; its cards once a region is picked (or right away when it has
    // only one). A search looks through all of the brand's regions at once.
    const regionCode = region ?? (regions.length === 1 ? regions[0]?.key : undefined);
    const [giftCards, listError] =
      platform && (regionCode || search)
        ? await catchError(() => getProviderGiftCards({ ...itemsQuery, platform, regionCode }))
        : [null, null];
    if (listError !== null) return <TableErrorState error={listError} />;

    return (
      <ProviderDetails
        provider={provider}
        brands={brands}
        selectedGroup={platform ?? null}
        giftCards={giftCards ?? undefined}
        regions={platform ? regions : undefined}
        selectedRegion={regionCode ?? null}
        zone={zone}
        balance={{ data: balance, error: balanceError }}
        pagination={pagination}
      />
    );
  }

  const [[provider, providerError], [games, gamesError]] = await Promise.all([
    catchError(() => getProviderById(id)),
    catchError(() => getProviderGames(groupsQuery)),
  ]);
  if (providerError !== null) return <PageErrorState error={providerError} backHref="/providers" />;
  if (gamesError !== null) return <TableErrorState error={gamesError} />;

  const gameId = group ?? games.data[0]?.id;
  const [regionsResult, regionsError] = gameId
    ? await catchError(() => getProviderTopupRegions({ providerId: id, gameId }))
    : [null, null];
  if (regionsError !== null) return <TableErrorState error={regionsError} />;
  const regions = await labelRegions(regionsResult?.data ?? []);

  // Same as gift cards: a game sold in several regions shows them first. One that's only Global
  // (or any single region) opens its packages right away.
  const regionKey = region ?? (regions.length <= 1 ? regions[0]?.key : undefined);
  const [topups, listError] =
    gameId && (regionKey || search || regions.length === 0)
      ? await catchError(() => getProviderTopups({ ...itemsQuery, gameId, region: regionKey }))
      : [null, null];
  if (listError !== null) return <TableErrorState error={listError} />;

  return (
    <ProviderDetails
      provider={provider}
      games={games}
      selectedGroup={gameId ?? null}
      topups={topups ?? undefined}
      regions={gameId ? regions : undefined}
      selectedRegion={regionKey ?? null}
      zone={zone}
      balance={{ data: balance, error: balanceError }}
      pagination={pagination}
    />
  );
}

/** Adds each region's name (in the dashboard's language) and flag */
async function labelRegions(regions: ProviderRegion[]): Promise<CatalogRegion[]> {
  const label = await getRegionLabeler();
  return regions.map((r) => ({ ...r, ...label(r.regionCode, r.regionName) }));
}
