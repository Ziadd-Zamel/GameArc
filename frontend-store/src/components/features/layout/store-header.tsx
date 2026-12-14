"use client"

import * as React from "react"
import Image from "next/image"
import { SearchIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "cn"

import { Link, useRouter } from "@/i18n/navigation"

/*
 * StoreHeader (the approved header design, from the old product page):
 *  - an optional lime announcement strip (text from the store settings, with an optional link);
 *  - a navy bar: the GameArc logo (never mirrored), a white search pill with a lime button, Track order and Log in;
 *  - a white row of section links, the current one in lime.
 * Under 900px the search drops to its own full-width line and Track order hides (it stays in the menu).
 * The search sends the visitor to the product search page (/products?q=…).
 */
type NavItem = { label: string; href: string; current?: boolean }

function StoreHeader({
  announcement,
  nav,
  query = "",
  className,
}: {
  announcement?: { text: string; link?: { label: string; href: string } } | null
  nav: NavItem[]
  /** The current search words, shown in the field on the search page. */
  query?: string
  className?: string
}) {
  const t = useTranslations("Store.header")
  const router = useRouter()
  const [q, setQ] = React.useState(query)
  return (
    <header className={className}>
      {announcement ? (
        <div className="flex min-h-9 items-center justify-center gap-3 bg-lime px-3.5 py-1.5 text-center text-[13px] font-bold text-navy">
          <span>{announcement.text}</span>
          {announcement.link ? (
            <Link href={announcement.link.href} className="rounded-full bg-white px-3 py-[3px] text-[12px] text-navy no-underline hover:underline focus-visible:outline-2 focus-visible:outline-navy">
              {announcement.link.label}
            </Link>
          ) : null}
        </div>
      ) : null}
      <div className="bg-navy">
        <div className="mx-auto flex min-h-[68px] w-full max-w-(--container-page) items-center gap-[18px] px-[clamp(14px,3vw,24px)] max-[900px]:flex-wrap max-[900px]:gap-2.5 max-[900px]:py-2.5">
          <Link href="/" dir="ltr" aria-label="GameArc" className="inline-flex flex-none items-center gap-2 rounded-[8px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime">
            <Image src="/brand/icon-reversed.png" alt="" width={277} height={203} priority className="h-auto w-10" />
            <Image src="/brand/wordmark-reversed.png" alt="" width={496} height={57} priority className="h-auto w-28" />
          </Link>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              const words = q.trim()
              if (words) router.push({ pathname: "/products", query: { q: words } })
            }}
            className="mx-auto flex h-11 max-w-[560px] flex-1 items-center gap-2 rounded-full bg-white ps-4 pe-1 text-fg-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime max-[900px]:order-3 max-[900px]:max-w-none max-[900px]:basis-full dark:bg-surface"
          >
            <SearchIcon aria-hidden className="size-[18px] flex-none" />
            <input
              type="search"
              name="q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("search")}
              aria-label={t("search")}
              enterKeyHint="search"
              className="min-w-0 flex-1 border-0 bg-transparent text-[14px] text-fg-strong outline-none placeholder:text-fg-muted"
            />
            <button type="submit" className="inline-flex h-9 cursor-pointer items-center rounded-full bg-lime px-[18px] text-[14px] font-extrabold text-navy hover:bg-[#b5dd35] focus-visible:outline-2 focus-visible:outline-navy">
              {t("searchBtn")}
            </button>
          </form>
          <div className="flex flex-none gap-2.5 max-[900px]:ms-auto">
            <Link
              href="/track"
              className="inline-flex h-10 items-center rounded-full px-[18px] text-[14px] font-bold whitespace-nowrap text-white no-underline shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.55)] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime max-[900px]:hidden"
            >
              {t("track")}
            </Link>
            <Link
              href="/login"
              className="inline-flex h-10 items-center rounded-full bg-white px-[18px] text-[14px] font-bold whitespace-nowrap text-navy no-underline hover:bg-[#e8edf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime max-[900px]:h-9 max-[900px]:px-3.5"
            >
              {t("login")}
            </Link>
          </div>
        </div>
      </div>
      <nav aria-label={t("navLabel")} className="border-b border-line-subtle bg-surface">
        <ul className="flex justify-center gap-1.5 overflow-x-auto px-3.5 py-2.5 [scrollbar-width:none]">
          {nav.map((n) => (
            <li key={n.href} className="flex-none">
              <Link
                href={n.href}
                aria-current={n.current ? "page" : undefined}
                className={cn(
                  "inline-flex rounded-full px-4 py-[7px] text-[14px] font-bold text-fg-body no-underline outline-none hover:bg-hover focus-visible:outline-2 focus-visible:outline-focus-ring",
                  "aria-[current=page]:bg-lime aria-[current=page]:text-navy"
                )}
              >
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

export { StoreHeader }
export type { NavItem }
