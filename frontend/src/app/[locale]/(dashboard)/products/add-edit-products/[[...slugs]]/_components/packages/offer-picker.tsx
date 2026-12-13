"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Loader2, Plus, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { searchOffers } from "../../../../_hooks/use-product-packages";
import OfferRow from "./offer-row";

/** Waits for the typing to stop before searching */
function useDebounced(value: string, ms = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

/** Search every provider's items of the product's kind and link them to the package */
export default function OfferPicker({
  productId,
  regionCode,
  initialSearch,
  linkedIds,
  zones,
  onLink,
}: {
  productId: string;
  regionCode: string;
  initialSearch: string;
  linkedIds: string[];
  /** Prices are also shown in these zones' currencies */
  zones: Pick<PackageZone, "id" | "currencyCode" | "rate">[];
  onLink: (offer: PackageOffer) => void;
}) {
  const t = useTranslations("Packages");
  const [search, setSearch] = useState(initialSearch);
  const [inStock, setInStock] = useState(true);
  const term = useDebounced(search.trim());

  const { data, isFetching, error } = useQuery({
    queryKey: ["package-offers", productId, term, regionCode, inStock],
    queryFn: () =>
      searchOffers({ productId, search: term, regionCode, inStock }),
    enabled: term.length >= 2,
    staleTime: 60_000,
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 z-10 top-1/2 size-4 -translate-y-1/2 text-weaker" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("search_offers_placeholder")}
            inputSize="dashboard"
            radius="sm"
            className="ps-9"
            dir="auto"
            // Enter searches here; it must not save the package
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
          />
          {isFetching && (
            <Loader2 className="absolute end-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-brand-primary" />
          )}
        </div>
        <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-weak">
          <Switch checked={inStock} onCheckedChange={setInStock} />
          {t("in_stock_only")}
        </label>
      </div>

      <div className="max-h-80 space-y-2 overflow-y-auto pe-1">
        {term.length < 2 ? (
          <p className="py-6 text-center text-sm text-weaker">
            {t("search_offers_hint")}
          </p>
        ) : error ? (
          <p className="py-6 text-center text-sm text-error">{error.message}</p>
        ) : data && data.items.length === 0 ? (
          <p className="py-6 text-center text-sm text-weaker">
            {t("no_offers")}
          </p>
        ) : (
          data?.items.map((offer) => {
            const linked = linkedIds.includes(offer.id);
            return (
              <OfferRow
                key={offer.id}
                offer={offer}
                inRegion={offer.inRegion}
                zones={zones}
                action={
                  <Button
                    type="button"
                    size="icon-md"
                    variant={linked ? "ghost" : "outline"}
                    className="shrink-0 rounded-lg"
                    disabled={linked}
                    aria-label={linked ? t("linked") : t("link")}
                    onClick={() => onLink(offer)}
                  >
                    {linked ? (
                      <Check className="size-4 text-success" />
                    ) : (
                      <Plus className="size-4" />
                    )}
                  </Button>
                }
              />
            );
          })
        )}
        {data && data.total > data.items.length && (
          <p className="py-2 text-center text-xs text-weaker">
            {t("more_offers", { shown: data.items.length, total: data.total })}
          </p>
        )}
      </div>
    </div>
  );
}
