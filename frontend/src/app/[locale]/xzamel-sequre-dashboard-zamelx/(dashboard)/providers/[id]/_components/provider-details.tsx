"use client";

import { useFormatter, useTranslations } from "next-intl";
import { parseAsString, useQueryStates } from "nuqs";
import PageHeader from "@/components/shared/page-header";
import { pageTabs } from "@/components/shared/page-tabs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SyncPoller from "../../_components/sync-poller";
import SyncProviderButton from "../../_components/sync-provider-button";
import SyncStatusBadge from "../../_components/sync-status-badge";
import { ItemChip, Money } from "./catalog-cells";
import CatalogGroups, { type CatalogGroup } from "./catalog-groups";
import CatalogItemCard from "./catalog-item-card";
import CatalogItems from "./catalog-items";
import ProviderBalanceCard from "./provider-balance-card";
import ProviderPowerButton from "./provider-power-button";
import { DASHBOARD_PATH } from "@/config/routes";


type ProviderDetailsProps = {
  provider: Provider;
  /** Only the open tab's lists are set */
  games?: Paginated<ProviderGame>;
  topups?: Paginated<ProviderTopup>;
  brands?: Paginated<ProviderBrand>;
  giftCards?: Paginated<ProviderGiftCard>;
  /** The picked game's / brand's regions, and the one open */
  regions?: CatalogRegion[];
  selectedRegion?: string | null;
  /** Prices are also shown in this currency (null: no zone or no rates) */
  zone: ZonePricing | null;
  /** Our live balance at the provider, or why it couldn't be read */
  balance: { data: ProviderBalances | null; error: string | null };
  /** Picked game id / brand name */
  selectedGroup: string | null;
  pagination: { currentPage: number; limit: number };
};

export default function ProviderDetails({
  provider,
  games,
  topups,
  brands,
  giftCards,
  regions,
  selectedRegion = null,
  selectedGroup,
  pagination,
  zone,
  balance,
}: ProviderDetailsProps) {
  // Translations
  const t = useTranslations("Providers");
  const format = useFormatter();

  // Tab: switching reloads the page data and starts browsing from scratch
  const [{ tab }, setQuery] = useQueryStates(
    {
      tab: parseAsString.withDefault("topups"),
      group: parseAsString,
      group_search: parseAsString,
      group_page: parseAsString,
      region: parseAsString,
      page: parseAsString,
      per_page: parseAsString,
      search: parseAsString,
    },
    { shallow: false },
  );

  const gameGroups: CatalogGroup[] = (games?.data ?? []).map((g) => ({
    ...g,
    key: g.id,
  }));
  const brandGroups: CatalogGroup[] = (brands?.data ?? []).map((b) => ({
    ...b,
    key: b.platform,
    name: b.platform,
  }));

  return (
    <div className="relative">
      <SyncPoller
        providers={[
          { id: provider.id, running: provider.syncStatus === "RUNNING" },
        ]}
      />

      <PageHeader
        breadcrumbs={[
          { label: t("title"), href: `${DASHBOARD_PATH}/providers` },
          { label: provider.name },
        ]}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <ProviderPowerButton provider={provider} />
            {provider.isActive ? <SyncProviderButton provider={provider} size="lg" /> : null}
          </div>
        }
      />

      {/* Sync summary */}
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-surface-raised p-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-weaker">{t("sync_state")}:</span>
          <SyncStatusBadge provider={provider} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-weaker">{t("last_sync")}:</span>
          <span className="font-semibold text-strong">
            {provider.lastSyncedAt
              ? format.dateTime(new Date(provider.lastSyncedAt), {
                  dateStyle: "medium",
                  timeStyle: "short",
                })
              : "—"}
          </span>
        </div>
        {!provider.isActive ? (
          <span className="font-semibold text-error">{t("off_hint")}</span>
        ) : null}
        {!provider.isConfigured ? (
          <span className="text-warning">{t("not_configured_hint")}</span>
        ) : null}
        {provider.syncStatus === "FAILED" && provider.lastSyncError ? (
          <span className="text-error">{provider.lastSyncError}</span>
        ) : null}
      </div>

      {provider.supportsBalance && provider.isConfigured ? (
        <ProviderBalanceCard
          provider={provider}
          balance={balance.data}
          error={balance.error}
          zone={zone}
        />
      ) : null}

      <div className="mt-4 rounded-xl bg-surface-raised p-4">
        <Tabs
          value={tab}
          onValueChange={(value) => {
            void setQuery({
              tab: value,
              group: null,
              group_search: null,
              group_page: null,
              region: null,
              page: null,
              per_page: null,
              search: null,
            });
          }}
          className="w-full"
        >
          <TabsList className={pageTabs.list}>
            <TabsTrigger
              value="topups"
              className={pageTabs.trigger}
              indicatorClassName={pageTabs.indicator}
            >
              {t("topups")} ({format.number(provider.topupsCount)})
            </TabsTrigger>
            <TabsTrigger
              value="gift-cards"
              className={pageTabs.trigger}
              indicatorClassName={pageTabs.indicator}
            >
              {t("gift_cards")} ({format.number(provider.giftCardsCount)})
            </TabsTrigger>
          </TabsList>

          {/* Top-ups: pick a game, see its packages */}
          <TabsContent value="topups" className="mt-0">
            {games ? (
              <div className="grid items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
                <CatalogGroups
                  groups={gameGroups}
                  meta={games.meta}
                  selected={selectedGroup}
                  showPopularFilter={provider.supportsTags}
                  title={t("games")}
                />
                <CatalogItems
                  group={
                    gameGroups.find((g) => g.key === selectedGroup) ?? null
                  }
                  fallbackName={topups?.data[0]?.parent?.name}
                  meta={topups?.meta ?? null}
                  pagination={pagination}
                  regions={regions}
                  selectedRegion={selectedRegion}
                >
                  {topups?.data.map((topup) => (
                    <CatalogItemCard
                      key={topup.id}
                      item={topup}
                      zone={zone}
                      details={
                        <>
                          {topup.needsPlayerId ? (
                            <ItemChip>{t("needs_player_id")}</ItemChip>
                          ) : null}
                          {topup.needsServerId ? (
                            <ItemChip>{t("needs_server_id")}</ItemChip>
                          ) : null}
                        </>
                      }
                    />
                  ))}
                </CatalogItems>
              </div>
            ) : null}
          </TabsContent>

          {/* Gift cards: pick a brand, see its cards */}
          <TabsContent value="gift-cards" className="mt-0">
            {brands ? (
              <div className="grid items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
                <CatalogGroups
                  groups={brandGroups}
                  meta={brands.meta}
                  selected={selectedGroup}
                  showPopularFilter={provider.supportsTags}
                  title={t("brands")}
                />
                <CatalogItems
                  group={
                    brandGroups.find((g) => g.key === selectedGroup) ?? null
                  }
                  fallbackName={selectedGroup ?? undefined}
                  meta={giftCards?.meta ?? null}
                  pagination={pagination}
                  regions={regions}
                  selectedRegion={selectedRegion}
                >
                  {giftCards?.data.map((card) => (
                    <CatalogItemCard
                      key={card.id}
                      item={card}
                      zone={zone}
                      details={
                        <>
                          <ItemChip title={card.regionName ?? undefined}>
                            {card.regionCode}
                          </ItemChip>
                          {card.denomination ? (
                            <ItemChip>
                              <Money
                                amount={card.denomination}
                                currency={card.denominationCurrency}
                              />
                            </ItemChip>
                          ) : null}
                        </>
                      }
                    />
                  ))}
                </CatalogItems>
              </div>
            ) : null}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
