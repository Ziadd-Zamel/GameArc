import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ProviderDetailsPage from "./_components/provider-details-page";

interface MainPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    tab?: string;
    group?: string;
    group_search?: string;
    group_filter?: string;
    region?: string;
    group_page?: string;
    page?: string;
    per_page?: string;
    search?: string;
  }>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Providers");
  return { title: t("title") };
}

export default async function Page({ params, searchParams }: MainPageProps) {
  const { id } = await params;
  const resolvedParams = await searchParams;

  const tab: ProviderCatalogTab = resolvedParams.tab === "gift-cards" ? "gift-cards" : "topups";
  const toPage = (value?: string) => Math.max(1, Number(value) || 1);
  // The API caps limit at 100
  const perPage = Math.max(1, Math.min(100, Number(resolvedParams.per_page) || 24));
  // A game is picked by id, a brand by name (max 50 chars on the API)
  const group = resolvedParams.group?.trim().slice(0, 50) || undefined;

  return (
    <ProviderDetailsPage
      // A hand-edited URL shouldn't turn into an API validation error
      id={UUID.test(id) ? id : null}
      tab={tab}
      group={tab === "topups" && group && !UUID.test(group) ? undefined : group}
      groupSearch={resolvedParams.group_search?.trim() || undefined}
      popularOnly={resolvedParams.group_filter === "popular"}
      // A code for gift cards ("US"), the provider's region name for top-ups ("Indonesia")
      region={
        (tab === "gift-cards"
          ? resolvedParams.region?.trim().toUpperCase().slice(0, 30)
          : resolvedParams.region?.trim().slice(0, 100)) || undefined
      }
      groupPage={toPage(resolvedParams.group_page)}
      page={toPage(resolvedParams.page)}
      per_page={perPage}
      search={resolvedParams.search?.trim() || undefined}
    />
  );
}
