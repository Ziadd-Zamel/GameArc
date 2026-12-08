import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import LoginPage from "./_components/login-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth");
  return { title: t("submit") };
}

export default function Page() {
  return <LoginPage />;
}
