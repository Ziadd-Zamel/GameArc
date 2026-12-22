"use client";

import {
  Banknote,
  Clock,
  CreditCard,
  Eye,
  FileText,
  Globe2,
  Hand,
  LogIn,
  Monitor,
  Repeat,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import PageHeader from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { EmptyLine, StatTile } from "../../../_components/analytics-blocks";
import { useAnalyticsFormat } from "../../../_lib/use-analytics-format";
import { OutcomeBadges } from "../../_components/outcome-badges";
import { DEVICE_ICON } from "../../_components/visitors-table";

const EVENT_STYLE: Record<VisitorEventType, { icon: LucideIcon; className: string }> = {
  PAGE_VIEW: { icon: FileText, className: "bg-surface-neutral text-weak" },
  VIEW_ITEM: { icon: Eye, className: "bg-brand-primary-weakest text-brand-primary" },
  SELECT_PACKAGE: { icon: Hand, className: "bg-info-weakest text-info" },
  BEGIN_CHECKOUT: { icon: CreditCard, className: "bg-warning-weakest text-warning" },
  PURCHASE: { icon: ShoppingBag, className: "bg-success-weakest text-success" },
};

interface SessionViewProps {
  data: AnalyticsSessionDetails;
  rangeQuery: string;
}

export default function SessionView({ data, rangeQuery }: SessionViewProps) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const { session, events, visitorSessions } = data;
  const DeviceIcon = DEVICE_ICON[session.device as keyof typeof DEVICE_ICON] ?? Monitor;
  const started = new Date(session.startedAt);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumbs={[
          { label: t("visitors_title"), href: `/analytics/visitors${rangeQuery}` },
          {
            label: t("session_of", {
              time: f.format.dateTime(started, { dateStyle: "medium", timeStyle: "short" }),
            }),
          },
        ]}
        action={<OutcomeBadges session={session} />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          icon={Clock}
          label={t("duration")}
          value={f.duration(session.durationSec)}
          sub={t("pages_count", { count: session.pages })}
        />
        <StatTile
          icon={Repeat}
          label={t("visitor_visits")}
          value={f.num(visitorSessions)}
          sub={session.returning ? t("returning") : t("new_visitor")}
        />
        <StatTile icon={DeviceIcon} label={t("device_label")} value={f.deviceLabel(session.device)} />
        <StatTile
          icon={Banknote}
          label={t("revenue")}
          value={session.revenue > 0 ? f.money(session.revenue) : "—"}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
        <SectionCard title={t("visit_details")}>
          <dl className="flex flex-col divide-y divide-border-default text-sm">
            <Detail icon={Globe2} label={t("source")}>
              <span dir={session.source && session.source !== "direct" ? "ltr" : undefined}>
                {f.sourceLabel(session.source)}
              </span>
            </Detail>
            <Detail icon={LogIn} label={t("landing_page")}>
              <span dir="ltr" className="break-all">
                {session.landingPath}
              </span>
            </Detail>
            <Detail icon={Clock} label={t("started_at")}>
              {f.format.dateTime(started, { dateStyle: "medium", timeStyle: "medium" })}
            </Detail>
            <Detail icon={Clock} label={t("ended_at")}>
              {f.format.dateTime(new Date(session.endedAt), { dateStyle: "medium", timeStyle: "medium" })}
            </Detail>
            <Detail icon={Eye} label={t("products_seen")}>
              {session.products.length === 0 ? (
                "—"
              ) : (
                <span className="flex flex-col items-end gap-0.5">
                  {session.products.map((p) => (
                    <Link
                      key={p.id}
                      href={`/analytics/products/${p.id}${rangeQuery}`}
                      className="text-brand-primary hover:underline"
                    >
                      {f.nameOf(p)}
                    </Link>
                  ))}
                </span>
              )}
            </Detail>
          </dl>
          <p className="mt-3 text-xs leading-5 text-weaker">{t("privacy_note")}</p>
        </SectionCard>

        <SectionCard title={t("timeline_title")}>
          {events.length === 0 ? (
            <EmptyLine text={t("timeline_empty")} />
          ) : (
            <ol className="relative flex flex-col">
              {events.map((event, i) => (
                <TimelineItem
                  key={event.id}
                  event={event}
                  start={started}
                  last={i === events.length - 1}
                  rangeQuery={rangeQuery}
                />
              ))}
            </ol>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

function Detail({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="flex shrink-0 items-center gap-1.5 text-weaker">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd className="min-w-0 text-end font-medium text-strong">{children}</dd>
    </div>
  );
}

function TimelineItem({
  event,
  start,
  last,
  rangeQuery,
}: {
  event: AnalyticsSessionEvent;
  start: Date;
  last: boolean;
  rangeQuery: string;
}) {
  const t = useTranslations("Analytics");
  const f = useAnalyticsFormat();
  const style = EVENT_STYLE[event.type] ?? EVENT_STYLE.PAGE_VIEW;
  const Icon = style.icon;
  const at = new Date(event.at);
  const offsetSec = Math.max(0, (at.getTime() - start.getTime()) / 1000);

  const product = event.product ? (
    <Link
      href={`/analytics/products/${event.product.id}${rangeQuery}`}
      className="font-semibold text-brand-primary hover:underline"
    >
      {f.nameOf(event.product)}
    </Link>
  ) : null;
  const pkg = event.package ? <span className="font-semibold">{f.nameOf(event.package)}</span> : null;

  let label: React.ReactNode;
  switch (event.type) {
    case "PAGE_VIEW":
      label = product
        ? t.rich("event.page_view_product", { product: () => product })
        : event.path === "/"
          ? t("event.page_view_home")
          : t.rich("event.page_view_path", {
              path: () => (
                <span dir="ltr" className="font-semibold">
                  {event.path}
                </span>
              ),
            });
      break;
    case "VIEW_ITEM":
      label = product ? t.rich("event.view_item", { product: () => product }) : t("event.view_item_unknown");
      break;
    case "SELECT_PACKAGE":
      label = pkg
        ? t.rich("event.select_package", { package: () => pkg })
        : t("event.select_package_unknown");
      break;
    case "BEGIN_CHECKOUT":
      label = t("event.begin_checkout");
      break;
    case "PURCHASE":
      label =
        event.orderNumber != null
          ? t.rich("event.purchase", {
              order: () => (
                <Link
                  href={event.orderId ? `/orders/${event.orderId}` : `/orders?search=${event.orderNumber}`}
                  dir="ltr"
                  className="font-semibold text-brand-primary hover:underline"
                >
                  #{event.orderNumber}
                </Link>
              ),
            })
          : t("event.purchase_unknown");
      break;
  }

  // What the step was about, when the label doesn't already say it
  const context =
    event.type === "SELECT_PACKAGE" || event.type === "BEGIN_CHECKOUT" || event.type === "PURCHASE"
      ? [
          event.type !== "SELECT_PACKAGE" && event.package ? f.nameOf(event.package) : null,
          event.product ? f.nameOf(event.product) : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : "";

  return (
    <li className="relative flex gap-3 pb-5 last:pb-0">
      {!last ? (
        <span className="absolute start-[17px] top-10 bottom-0 w-px bg-border-default" aria-hidden />
      ) : null}
      <span
        className={cn(
          "relative flex size-9 shrink-0 items-center justify-center rounded-full",
          style.className,
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1.5">
        <span className="text-sm text-strong">{label}</span>
        {context ? <span className="text-xs text-weak">{context}</span> : null}
        <span className="flex flex-wrap items-center gap-x-2 text-xs text-weaker">
          <span>{f.format.dateTime(at, { timeStyle: "medium" })}</span>
          {offsetSec >= 1 ? <span>{t("after_start", { time: f.duration(offsetSec) })}</span> : null}
          {event.value != null && event.value > 0 ? (
            <span dir="ltr" className="font-semibold text-weak">
              {f.money(event.value)}
            </span>
          ) : null}
        </span>
      </div>
    </li>
  );
}
