import { TableErrorState } from "@/components/shared/table/table-states";
import { compareProviders } from "@/lib/api/compare.api";
import { getExchangeRates } from "@/lib/api/exchange-rate.api";
import { getZones } from "@/lib/api/zone.api";
import catchError from "@/lib/utils/catch-error";
import { getRegionLabeler } from "../../providers/[id]/_components/region-names";
import CompareView from "./compare-view";

interface ComparePageProps {
  search?: string;
  kind: CompareKind;
  inStockOnly: boolean;
  /** Only packs more than one provider sells */
  multiOnly: boolean;
}

export default async function ComparePage({ search, kind, inStockOnly, multiOnly }: ComparePageProps) {
  const filters = { search, kind, inStockOnly, multiOnly };
  if (!search) return <CompareView filters={filters} result={null} regions={[]} zone={null} />;

  // Prices also show in the main zone's currency (the first active zone, e.g. Egypt → EGP), like the provider pages
  const [[result, error], [zones], [rates]] = await Promise.all([
    catchError(() => compareProviders({ search, kind, inStock: inStockOnly })),
    catchError(() => getZones({ status: "active" })),
    catchError(() => getExchangeRates()),
  ]);
  if (error !== null) return <TableErrorState error={error} />;

  const mainZone = zones?.data[0];
  const zone: ZonePricing | null = mainZone && rates ? { currency: mainZone.currencyCode, rates } : null;

  const label = await getRegionLabeler();
  const regions: CompareRegionView[] = result.regions
    .map((r) => ({ ...r, packs: multiOnly ? r.packs.filter((p) => p.providerIds.length > 1) : r.packs }))
    .filter((r) => r.packs.length > 0)
    .map((r) => {
      // A few countries sold as one ("MY/SG"): each named, no single flag
      if (r.code.includes("/")) {
        const name = r.code
          .split("/")
          .map((code) => label(code, code).name)
          .join(" / ");
        return { ...r, label: { regionCode: null, name, flag: null } };
      }
      const { name, flag } = label(r.code, r.code);
      return { ...r, label: { regionCode: r.code === "UNKNOWN" ? null : r.code, name, flag } };
    });

  return <CompareView filters={filters} result={result} regions={regions} zone={zone} />;
}
