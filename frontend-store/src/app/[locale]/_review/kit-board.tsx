"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronLeftIcon, LayoutGridIcon, ListIcon, PackageIcon, SettingsIcon, HeartIcon, UsersIcon, CopyIcon, Trash2Icon } from "lucide-react"

import { PlayerIdSteps } from "@/components/features/product/player-id-steps"
import { Alert } from "@/components/ui/alert"
import { Badge, Count } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu"
import { Countdown } from "@/components/ui/countdown"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Illustration } from "@/components/ui/illustration"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"
import { KeyValue, KeyValueRow } from "@/components/ui/key-value"
import { Ltr } from "@/components/ui/ltr"
import { Nav, NavGroup, NavLink, PrevNext } from "@/components/ui/nav"
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious, PaginationSummary, pageList } from "@/components/ui/pagination"
import { Price } from "@/components/ui/price"
import { Progress } from "@/components/ui/progress"
import { ResponsivePopover } from "@/components/ui/responsive-popover"
import { SectionHeading } from "@/components/ui/section-heading"
import { Loading, Skeleton, SkeletonCard, SkeletonList, SkeletonText } from "@/components/ui/skeleton"
import { Toaster, toast } from "@/components/ui/sonner"
import { InlineLoading, Spinner } from "@/components/ui/spinner"
import { StepIndicator, Stepper, Timeline } from "@/components/ui/steps"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { TooltipProvider, TruncatedText } from "@/components/ui/tooltip"

import { kitCopy } from "./kit-copy"

/* Review only: every kit piece with simulated data, in light and dark. Gated by allowIndexing. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-line-subtle pt-6">
      <h2 className="font-heading text-[20px] font-semibold text-fg-strong">{title}</h2>
      {children}
    </section>
  )
}
const Row = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("flex flex-wrap items-center gap-2.5", className)}>{children}</div>

const TONES = ["neutral", "info", "success", "warning", "error", "brand", "navy"] as const
// A fixed, simulated end time (two days after load) for the countdown.
const END = Date.now() + 2 * 86400_000 + 3 * 3600_000

function Board({ locale, dark }: { locale: "ar" | "en"; dark?: boolean }) {
  const t = kitCopy[locale]
  const [page, setPage] = React.useState(3)
  const total = 12
  return (
    <div className={cn("flex flex-col gap-8 rounded-[24px] bg-page p-4 sm:p-6", dark && "dark")}>
      <h2 className="font-heading text-[24px] font-semibold text-fg-strong">{dark ? t.dark : t.light}</h2>

      <Section title={t.sections.badges}>
        {(["subtle", "solid", "outline"] as const).map((v) => (
          <Row key={v}>
            {TONES.map((tone) => (
              <Badge key={tone} tone={tone} variant={v} dot={v === "subtle"}>
                {t.tones[tone]}
              </Badge>
            ))}
          </Row>
        ))}
        <Row>
          {(Object.keys(t.status) as (keyof typeof t.status)[]).map((s) => (
            <Badge key={s} status={s}>
              {t.status[s]}
            </Badge>
          ))}
        </Row>
        <Row>
          {(Object.keys(t.availability) as (keyof typeof t.availability)[]).map((s) => (
            <Badge key={s} availability={s} size="sm">
              {t.availability[s]}
            </Badge>
          ))}
        </Row>
        <Row>
          {(Object.keys(t.promo) as (keyof typeof t.promo)[]).map((s) => (
            <Badge key={s} promo={s}>
              {t.promo[s]}
            </Badge>
          ))}
          {(Object.keys(t.type) as (keyof typeof t.type)[]).map((s) => (
            <Badge key={s} type={s}>
              {t.type[s]}
            </Badge>
          ))}
        </Row>
        <Row>
          <Count value={3} label={t.cartCount} />
          <Count value={12} tone="lime" />
          <Count value={5} tone="error" />
          <Count value={8} tone="royal" />
          <Count value={140} tone="neutral" />
        </Row>
      </Section>

      <Section title={t.sections.alerts}>
        <div className="grid gap-3 md:grid-cols-2">
          {(["info", "success", "warning", "error", "neutral", "loading"] as const).map((tone) => (
            <Alert
              key={tone}
              tone={tone}
              title={t.alert[tone][0]}
              actions={tone === "error" ? <Button size="sm" variant="secondary">{t.alert.retry}</Button> : undefined}
              onDismiss={tone === "info" ? () => {} : undefined}
              dismissLabel={t.alert.dismiss}
            >
              {t.alert[tone][1]}
            </Alert>
          ))}
        </div>
      </Section>

      <Section title={t.sections.loading}>
        <Row className="gap-5 text-fg-strong">
          <Spinner size="sm" />
          <Spinner />
          <Spinner size="lg" tone="royal" />
          <Spinner size="xl" tone="royal" />
          <InlineLoading>{t.loadingText}</InlineLoading>
        </Row>
        <div className="grid gap-4 md:grid-cols-3">
          <Progress label={t.progress} value={60} valueText="60%" />
          <Progress label={t.progress} value={85} valueText="85%" tone="lime" />
          <Progress label={t.progressIndet} />
        </div>
        <Loading label={t.loadingRegion} className="grid gap-4 md:grid-cols-3">
          <SkeletonCard />
          <SkeletonList />
          <div className="flex flex-col gap-4">
            <Skeleton shape="image" />
            <div className="flex items-center gap-3">
              <Skeleton shape="circle" className="size-12" />
              <SkeletonText lines={2} className="flex-1" />
            </div>
          </div>
        </Loading>
      </Section>

      <Section title={t.sections.empty}>
        <Empty size="compact">
          <EmptyMedia>
            <Illustration name="cart" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle as="p">{t.empty.cartT}</EmptyTitle>
            <EmptyDescription>{t.empty.cartB}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm" variant="secondary">{t.empty.browse}</Button>
          </EmptyContent>
        </Empty>
        <Empty size="compact" kind="problem">
          <EmptyMedia variant="icon">
            <PackageIcon />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle as="p">{t.empty.connT}</EmptyTitle>
            <EmptyDescription>{t.empty.connB}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm" variant="outline">{t.empty.retry}</Button>
          </EmptyContent>
        </Empty>
        <div className="grid gap-4 md:grid-cols-2">
          <Empty>
            <EmptyMedia>
              <Illustration name="connection" tone="error" />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle>{t.empty.connT}</EmptyTitle>
              <EmptyDescription>{t.empty.connB}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button>{t.empty.retry}</Button>
            </EmptyContent>
          </Empty>
          <Empty size="page">
            <EmptyMedia>
              <Illustration name="search" />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle as="h3">{t.empty.pageT}</EmptyTitle>
              <EmptyDescription>{t.empty.pageB}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button>{t.empty.home}</Button>
            </EmptyContent>
          </Empty>
        </div>
        <Row className="justify-center">
          {(["favorites", "orders", "players", "filters", "notifications", "products", "giftcards", "list", "unavailable", "player-id"] as const).map((n) => (
            <Illustration key={n} name={n} size={72} />
          ))}
          <Illustration name="error" tone="error" size={72} />
          <Illustration name="maintenance" tone="warning" size={72} />
          <Illustration name="restricted" tone="neutral" size={72} />
        </Row>
      </Section>

      {dark ? null : (
        <Section title={t.sections.toast}>
          <Row>
            <Button variant="outline" onClick={() => toast.success(t.toasts.success, { action: { label: t.toasts.undo, onClick: () => {} } })}>
              {t.tones.success}
            </Button>
            <Button variant="outline" onClick={() => toast.info(t.toasts.info)}>{t.tones.info}</Button>
            <Button variant="outline" onClick={() => toast.warning(t.toasts.warning)}>{t.tones.warning}</Button>
            <Button variant="outline" onClick={() => toast.error(t.toasts.error, { description: t.toasts.errorD })}>{t.tones.error}</Button>
            <Button variant="outline" onClick={() => toast.neutral(t.toasts.neutral)}>{t.tones.neutral}</Button>
            <Button variant="outline" onClick={() => toast.loading(t.toasts.loading)}>{t.alert.loading[0]}</Button>
          </Row>
        </Section>
      )}

      <Section title={t.sections.tabs}>
        {(["track", "pills", "underline"] as const).map((v) => (
          <Tabs key={v} variant={v} defaultValue="all">
            <TabsList aria-label={t.sections.tabs} moreLabels={t.tabs.more}>
              <TabsTrigger value="all" count={24}>{t.tabs.all}</TabsTrigger>
              <TabsTrigger value="topup" count={12}>{t.tabs.topup}</TabsTrigger>
              <TabsTrigger value="gift">{t.tabs.gift}</TabsTrigger>
              <TabsTrigger value="subs">{t.tabs.subs}</TabsTrigger>
              <TabsTrigger value="soon" disabled>{t.tabs.soon}</TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="text-[14px] text-fg-muted">{t.tabs.panel}</TabsContent>
          </Tabs>
        ))}
        <Row>
          <ToggleGroup defaultValue="grid" aria-label={t.seg.grid}>
            <ToggleGroupItem value="grid" aria-label={t.seg.grid}><LayoutGridIcon /></ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label={t.seg.list}><ListIcon /></ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup defaultValue="month" aria-label={t.seg.month}>
            <ToggleGroupItem value="week">{t.seg.week}</ToggleGroupItem>
            <ToggleGroupItem value="month">{t.seg.month}</ToggleGroupItem>
            <ToggleGroupItem value="year">{t.seg.year}</ToggleGroupItem>
          </ToggleGroup>
          <ToggleGroup defaultValue="week" size="sm" aria-label={t.seg.week}>
            <ToggleGroupItem value="week">{t.seg.week}</ToggleGroupItem>
            <ToggleGroupItem value="month">{t.seg.month}</ToggleGroupItem>
          </ToggleGroup>
        </Row>
        <ToggleGroup block defaultValue="list" aria-label={t.seg.list}>
          <ToggleGroupItem value="grid">{t.seg.grid}</ToggleGroupItem>
          <ToggleGroupItem value="list">{t.seg.list}</ToggleGroupItem>
        </ToggleGroup>
      </Section>

      <Section title={t.sections.nav}>
        <Breadcrumb collapse aria-label={t.crumbs.games}>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="#">{t.crumbs.home}</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbEllipsis label={t.crumbs.show} />
            <BreadcrumbItem middle><BreadcrumbLink href="#">{t.crumbs.games}</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator className="max-[639px]:hidden" />
            <BreadcrumbItem middle><BreadcrumbLink href="#">{t.crumbs.cat}</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator className="max-[639px]:hidden" />
            <BreadcrumbItem><BreadcrumbPage>{t.crumbs.page}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <Pagination aria-label={t.pages.label}>
          <PaginationPrevious href="#" label={t.pages.prev} disabled={page === 1} onClick={(e) => (e.preventDefault(), setPage((p) => Math.max(1, p - 1)))} />
          <PaginationContent>
            {pageList(page, total).map((p, i) =>
              p === "gap" ? (
                <PaginationItem key={`g${i}`}><PaginationEllipsis /></PaginationItem>
              ) : (
                <PaginationItem key={p}>
                  <PaginationLink href="#" isActive={p === page} onClick={(e) => (e.preventDefault(), setPage(p))}>{p}</PaginationLink>
                </PaginationItem>
              )
            )}
          </PaginationContent>
          <PaginationSummary>{t.pages.of(page, total)}</PaginationSummary>
          <PaginationNext href="#" label={t.pages.next} disabled={page === total} onClick={(e) => (e.preventDefault(), setPage((p) => Math.min(total, p + 1)))} />
        </Pagination>

        <PrevNext label={t.prevNext.label} prev={{ href: "#", kicker: t.prevNext.prev, title: t.prevNext.a }} next={{ href: "#", kicker: t.prevNext.next, title: t.prevNext.b }} />

        <StepIndicator total={3} current={1} label={t.stepsLabel} />
        <Stepper steps={t.steps} current={1} doneLabel={t.done} />

        <Nav aria-label={t.nav.label}>
          <NavLink href="#" current icon={<PackageIcon />}>{t.nav.orders}</NavLink>
          <NavLink href="#" icon={<HeartIcon />}>{t.nav.fav}</NavLink>
          <NavLink href="#" icon={<UsersIcon />}>{t.nav.players}</NavLink>
          <NavLink href="#" icon={<SettingsIcon />}>{t.nav.settings}</NavLink>
        </Nav>
        <div className="grid gap-6 md:grid-cols-[260px_1fr]">
          <Nav orientation="vertical" aria-label={t.nav.label}>
            <NavGroup title={t.nav.g1}>
              <NavLink href="#" current icon={<PackageIcon />} count={4}>{t.nav.orders}</NavLink>
              <NavLink href="#" icon={<HeartIcon />} count={12}>{t.nav.fav}</NavLink>
            </NavGroup>
            <NavGroup title={t.nav.g2}>
              <NavLink href="#" icon={<UsersIcon />}>{t.nav.players}</NavLink>
              <NavLink href="#" icon={<SettingsIcon />}>{t.nav.settings}</NavLink>
            </NavGroup>
          </Nav>
          <div className="flex flex-col items-start gap-4">
            <Row>
              <DropdownMenu dir={locale === "ar" ? "rtl" : "ltr"}>
                <DropdownMenuTrigger look="menu" label={t.menu.label} />
                <DropdownMenuContent align="start">
                  <DropdownMenuItem>{t.menu.a}</DropdownMenuItem>
                  <DropdownMenuItem>{t.menu.b}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu dir={locale === "ar" ? "rtl" : "ltr"}>
                <DropdownMenuTrigger look="overflow" label={t.menu.more} />
                <DropdownMenuContent align="end">
                  <DropdownMenuItem><CopyIcon />{t.menu.c}</DropdownMenuItem>
                  <DropdownMenuItem variant="destructive"><Trash2Icon />{t.menu.d}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </Row>
            <ContextMenu dir={locale === "ar" ? "rtl" : "ltr"}>
              <ContextMenuTrigger className="grid h-24 w-full place-items-center rounded-[16px] border border-dashed border-line-control text-[14px] text-fg-muted">{t.menu.ctx}</ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem><CopyIcon />{t.menu.c}</ContextMenuItem>
                <ContextMenuItem variant="destructive"><Trash2Icon />{t.menu.d}</ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          </div>
        </div>
      </Section>

      <Section title={t.sections.display}>
        <SectionHeading kicker={t.heading.kicker} title={t.heading.title} subtitle={t.heading.sub} action={<Button variant="link">{t.heading.all}</Button>} />
        <div className="grid gap-4 md:grid-cols-2">
          <ItemGroup>
            {t.list.map(([a, b], i) => (
              <Item key={a} asChild>
                <a href="#">
                  <ItemContent>
                    <ItemTitle>{a}</ItemTitle>
                    <ItemDescription>{b}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Badge size="sm" status={(["completed", "processing", "failed"] as const)[i]}>{t.status[(["completed", "processing", "failed"] as const)[i]]}</Badge>
                    <ChevronLeftIcon aria-hidden className="ltr:-scale-x-100" />
                  </ItemActions>
                </a>
              </Item>
            ))}
          </ItemGroup>
          <KeyValue className="rounded-[18px] bg-surface px-4 py-1 shadow-[inset_0_0_0_1px_var(--card-edge)]">
            <KeyValueRow label={t.kv.order}><Ltr>#1042</Ltr></KeyValueRow>
            <KeyValueRow label={t.kv.date}><Ltr>2026-12-14</Ltr></KeyValueRow>
            <KeyValueRow label={t.kv.method}>{t.kv.methodV}</KeyValueRow>
            <KeyValueRow label={t.kv.total} total><Price amount={250} locale={locale} size="sm" /></KeyValueRow>
          </KeyValue>
        </div>
        <Table stack label={t.table.label}>
          <TableCaption>{t.table.caption}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>{t.table.id}</TableHead>
              <TableHead>{t.table.item}</TableHead>
              <TableHead>{t.table.status}</TableHead>
              <TableHead numeric>{t.table.amount}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {t.list.map(([a, b], i) => (
              <TableRow key={a}>
                <TableCell label={t.table.id}><Ltr>{a.replace(/^\D+/, "#")}</Ltr></TableCell>
                <TableCell label={t.table.item}>{b}</TableCell>
                <TableCell label={t.table.status}>
                  <Badge size="sm" status={(["completed", "processing", "failed"] as const)[i]}>{t.status[(["completed", "processing", "failed"] as const)[i]]}</Badge>
                </TableCell>
                <TableCell label={t.table.amount} numeric><Price amount={[250, 500, 120][i]} locale={locale} size="sm" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Row className="gap-6">
          <Price amount={250} locale={locale} size="sm" />
          <Price amount={250} was={300} locale={locale} labels={t.price} />
          <Price amount={1250.5} locale={locale} size="lg" />
          <Price amount={0} locale={locale} free={t.price.free} />
        </Row>
        <Row className="gap-6">
          <Countdown to={END} units={t.countdown.units} label={t.countdown.label} />
          <Countdown to={END} units={t.countdown.units} label={t.countdown.label} compact />
        </Row>
        <Timeline events={t.timeline.map(([title, time], i) => ({ title, time: time || undefined, state: i < 2 ? "done" : i === 2 ? "current" : "todo" }))} />
      </Section>

      <Section title={t.sections.helpers}>
        <div className="w-60 rounded-[12px] bg-surface p-3 text-[15px] text-fg-strong shadow-[inset_0_0_0_1px_var(--card-edge)]">
          <TruncatedText>{t.truncated}</TruncatedText>
        </div>
        <ResponsivePopover trigger={<Button variant="outline" className="self-start">{t.popover.open}</Button>} title={t.popover.title} closeLabel={t.popover.close}>
          <p className="text-[14px] leading-[1.6] text-fg-body">{t.popover.body}</p>
        </ResponsivePopover>
        <PlayerIdSteps steps={t.playerSteps} note={t.playerNote} className="max-w-md" />
        <p className="text-[15px] text-fg-body">
          {t.ltr}: <Ltr className="font-semibold text-fg-strong">GA-1042-X</Ltr>
        </p>
      </Section>
    </div>
  )
}

export function KitBoard({ locale }: { locale: "ar" | "en" }) {
  const t = kitCopy[locale]
  return (
    <TooltipProvider>
      <div className="flex flex-col gap-8">
        <h1 className="font-heading text-[28px] font-bold text-fg-strong">{t.title}</h1>
        <Board locale={locale} />
        <Board locale={locale} dark />
      </div>
      <Toaster dir={locale === "ar" ? "rtl" : "ltr"} label={t.toasts.label} closeLabel={t.toasts.close} />
    </TooltipProvider>
  )
}
