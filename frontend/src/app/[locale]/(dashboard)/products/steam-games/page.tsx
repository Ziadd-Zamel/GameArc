import { redirect } from "@/i18n/navigation";

/** The Steam games have a section of their own now */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  redirect({ href: "/steam-games", locale: (await params).locale });
}
