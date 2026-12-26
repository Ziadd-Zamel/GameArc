import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PaymentsPage from "./_components/payments-page";

interface PageProps {
  searchParams: Promise<{ page?: string; per_page?: string; status?: string; issues?: string }>;
}

const STATUSES: CardPaymentStatus[] = ["CREATING", "OPEN", "PROCESSING", "PAID", "FAILED", "EXPIRED"];

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Payments");
  return { title: t("title") };
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;
  return (
    <PaymentsPage
      page={Math.max(1, Math.trunc(Number(params.page)) || 1)}
      per_page={Math.max(1, Math.min(100, Math.trunc(Number(params.per_page)) || 15))}
      // A hand-edited URL shouldn't turn into an API validation error
      status={STATUSES.find((s) => s === params.status)}
      issues={params.issues === "true" ? "true" : undefined}
    />
  );
}
