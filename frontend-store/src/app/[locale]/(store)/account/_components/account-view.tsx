"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  BadgeCheckIcon,
  LogOutIcon,
  MailWarningIcon,
  PackageIcon,
  ShieldCheckIcon,
  UserRoundIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";

import CatalogueState from "@/components/features/catalogue/catalogue-state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Nav, NavLink } from "@/components/ui/nav";
import { Skeleton } from "@/components/ui/skeleton";
import { useLogout, useMyOrders, useSession } from "@/hooks";
import { Link, useRouter } from "@/i18n/navigation";

import HelpCard from "./help-card";
import OrdersSection, { FILTERS, type Filter } from "./orders-section";
import { ProfileSection, SecuritySection } from "./settings-sections";

/*
 * /account: the signed-in customer's own page.
 *  - A navy profile band: initial, name, email (verified or not), member since, and three counts from the API (all
 *    orders, awaiting payment, completed); each count opens the orders on that status.
 *  - Sections from the address (?tab=orders|profile|security, ?status= for the orders filter), so back and reload keep
 *    them. Phones: the sections as a row of links over the content (the footer's help box follows). From lg: a side menu (sections,
 *    sign out, help) beside the content.
 * Competitor study (Egyptian EGP stores): orders are the heart of the account, codes live inside the order, and help is
 * reachable from it. No wallet, points or saved player IDs: the API has none, so nothing is shown for them.
 * Signed out (an ended session): a link to log in and come back.
 */
const TABS = ["orders", "profile", "security"] as const;
type Tab = (typeof TABS)[number];
const ICONS: Record<Tab, React.ReactNode> = {
  orders: <PackageIcon aria-hidden />,
  profile: <UserRoundIcon aria-hidden />,
  security: <ShieldCheckIcon aria-hidden />,
};

const tabHref = (tab: Tab) => (tab === "orders" ? "/account" : `/account?tab=${tab}`);

export default function AccountView({ whatsapp }: { whatsapp: string | null }) {
  // Translation
  const t = useTranslations("Store.account");
  const session = useSession();
  const user = session.data;
  const params = useSearchParams();
  const tabParam = params.get("tab");
  const tab: Tab = TABS.includes(tabParam as Tab) ? (tabParam as Tab) : "orders";
  const statusParam = params.get("status");
  const status: Filter = FILTERS.includes(statusParam as Filter) ? (statusParam as Filter) : "all";

  if (session.isPending)
    return (
      <div className="flex w-full flex-1 flex-col bg-page">
        <div className="bg-navy dark:bg-surface">
          <div className="container-page mx-auto flex max-w-[1120px] flex-col gap-5 py-7 lg:py-10">
            <Skeleton className="h-16 w-64 rounded-[18px] opacity-20" />
            <Skeleton className="h-[76px] rounded-[18px] opacity-20" />
          </div>
        </div>
        <div className="container-page mx-auto flex w-full max-w-[1120px] flex-col gap-3 py-6">
          <Skeleton className="h-11 rounded-full" />
          <Skeleton className="h-28 rounded-[18px]" />
          <Skeleton className="h-28 rounded-[18px]" />
        </div>
      </div>
    );

  if (!user)
    return (
      <div className="container-page mx-auto flex w-full max-w-[860px] flex-1 flex-col gap-4 py-6 lg:py-10">
        <h1 className="font-heading text-[24px] font-extrabold text-fg-strong lg:text-[32px]">
          {t("title")}
        </h1>
        <LoginNeeded />
      </div>
    );

  const sections = TABS.map((key) => ({
    key,
    href: tabHref(key),
    label: t(`tabs.${key}`),
    icon: ICONS[key],
  }));

  return (
    <div className="flex w-full flex-1 flex-col bg-page">
      <ProfileBand user={user} status={tab === "orders" ? status : null} />

      <div className="container-page mx-auto grid w-full max-w-[1120px] gap-5 py-5 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-8 lg:py-8">
        {/* Side menu (from lg) */}
        <aside className="hidden lg:block">
          <div className="sticky top-[88px] flex flex-col gap-4">
            <div className="flex flex-col gap-3 rounded-[20px] bg-surface p-3 shadow-[inset_0_0_0_1px_var(--card-edge)]">
              <Nav orientation="vertical" aria-label={t("sections")}>
                {sections.map((s) => (
                  <NavLink key={s.key} asChild current={tab === s.key}>
                    <Link href={s.href} scroll={false}>
                      {s.icon}
                      <span className="min-w-0 flex-1 truncate">{s.label}</span>
                    </Link>
                  </NavLink>
                ))}
              </Nav>
              <div className="border-t border-line-subtle pt-3">
                <SignOutButton className="w-full justify-start px-3.5" />
              </div>
            </div>
            <HelpCard whatsapp={whatsapp} />
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-5">
          {/* Sections as a row (phones and tablets) */}
          <Nav
            aria-label={t("sections")}
            className="rounded-full bg-surface p-1 shadow-[inset_0_0_0_1px_var(--card-edge)] lg:hidden"
          >
            {sections.map((s) => (
              <NavLink
                key={s.key}
                asChild
                current={tab === s.key}
                className="justify-center px-3 max-sm:[&_svg]:hidden"
              >
                <Link href={s.href} scroll={false}>
                  {s.icon}
                  <span>{s.label}</span>
                </Link>
              </NavLink>
            ))}
          </Nav>

          {tab === "orders" ? <OrdersSection key={status} status={status} /> : null}
          {tab === "profile" ? <ProfileSection user={user} /> : null}
          {tab === "security" ? <SecuritySection /> : null}

          {/* Phones and tablets: sign out at the end (from lg it is in the side menu) */}
          <SignOutButton className="self-center lg:hidden" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------ Profile band ------------------------------------------------ */

function ProfileBand({ user, status }: { user: Customer; status: Filter | null }) {
  const t = useTranslations("Store.account");
  const locale = useLocale();
  const since = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    month: "long",
    year: "numeric",
  }).format(new Date(user.createdAt));
  const verified = Boolean(user.emailVerifiedAt);
  const initial = (user.name || user.email).trim().charAt(0).toUpperCase();

  return (
    <section
      aria-labelledby="account-name"
      className="relative isolate overflow-hidden bg-navy dark:bg-surface"
    >
      {/* Soft depth only: a royal glow and a faint lime one, behind everything */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_120%_at_100%_0%,rgb(46_111_214/0.32),transparent_60%),radial-gradient(50%_90%_at_0%_100%,rgb(182_230_45/0.10),transparent_65%)]"
      />

      <div className="container-page mx-auto flex max-w-[1120px] flex-col gap-5 py-6 sm:py-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:py-10">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar
            size="xl"
            className="size-16 bg-lime text-[26px] font-extrabold text-navy shadow-[0_12px_24px_-12px_rgb(182_230_45/0.7)] sm:size-[72px]"
          >
            <AvatarFallback className="font-heading">{initial}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col gap-1">
            {/* Lines follow the page's direction; a Latin name or the email is isolated inside them, never flipping the line */}
            <h1
              id="account-name"
              className="truncate font-heading text-[22px] leading-tight font-extrabold text-white sm:text-[26px]"
            >
              <bdi>{user.name || t("title")}</bdi>
            </h1>
            <p className="truncate text-[14px] text-white/70">
              <bdi dir="ltr">{user.email}</bdi>
            </p>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span
                className={cn(
                  "inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[12px] font-bold [&_svg]:size-3.5",
                  verified ? "bg-lime/15 text-lime" : "bg-white/10 text-white/80",
                )}
              >
                {verified ? <BadgeCheckIcon aria-hidden /> : <MailWarningIcon aria-hidden />}
                {verified ? t("verified") : t("unverified")}
              </span>
              <span className="inline-flex h-6 items-center rounded-full bg-white/10 px-2.5 text-[12px] font-semibold text-white/80">
                {t("memberSince", { date: since })}
              </span>
            </div>
          </div>
        </div>

        <OrderCounts status={status} />
      </div>
    </section>
  );
}

/** Three counts from the API (limit 1: only the totals are read). Each opens the orders on that status. */
function OrderCounts({ status }: { status: Filter | null }) {
  const t = useTranslations("Store.account.stats");
  const all = useMyOrders({ page: 1, limit: 1 });
  const awaiting = useMyOrders({ page: 1, limit: 1, status: "PENDING_PAYMENT" });
  const completed = useMyOrders({ page: 1, limit: 1, status: "COMPLETED" });
  const items: { key: Filter; label: string; n: number | undefined; tone?: string }[] = [
    { key: "all", label: t("total"), n: all.data?.meta.total },
    { key: "PENDING_PAYMENT", label: t("awaiting"), n: awaiting.data?.meta.total, tone: "text-[#ffc56b]" },
    { key: "COMPLETED", label: t("completed"), n: completed.data?.meta.total, tone: "text-lime" },
  ];

  return (
    <nav aria-label={t("label")} className="grid grid-cols-3 gap-2 sm:gap-3 lg:w-[460px] lg:flex-none">
      {items.map((it) => {
        const current = status === it.key;
        return (
          <Link
            key={it.key}
            href={it.key === "all" ? "/account" : `/account?status=${it.key}`}
            scroll={false}
            aria-current={current ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-col gap-1.5 rounded-[16px] bg-white/[0.06] px-3 py-3 text-start no-underline shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)] outline-none transition-colors duration-(--duration-fast) hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4",
              current && "bg-white/[0.12] shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.35)]",
            )}
          >
            <span
              className={cn(
                "font-heading text-[24px] leading-none font-extrabold text-white tabular-nums sm:text-[28px]",
                it.tone,
              )}
            >
              {it.n === undefined ? (
                <span className="inline-block h-6 w-8 animate-pulse rounded-md bg-white/15 align-middle" />
              ) : (
                it.n
              )}
            </span>
            <span className="text-[12px] leading-tight font-semibold text-balance text-white/70 sm:text-[13px]">
              {it.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

/* ------------------------------------------------ Small parts ------------------------------------------------ */

function SignOutButton({ className }: { className?: string }) {
  const t = useTranslations("Store.account.security");
  const router = useRouter();
  const logout = useLogout();
  return (
    <Button
      variant="ghost"
      className={cn("text-danger-text", className)}
      onClick={() => logout.mutate(undefined, { onSettled: () => router.replace("/") })}
      loading={logout.isPending}
    >
      <LogOutIcon aria-hidden />
      {t("logout")}
    </Button>
  );
}

function LoginNeeded() {
  const ta = useTranslations("Store.order");
  return (
    <CatalogueState
      illustration="search"
      title={ta("login")}
      description=""
      action={
        <Link href={`/login?next=${encodeURIComponent("/account")}`} className={buttonVariants()}>
          {ta("login")}
        </Link>
      }
    />
  );
}
