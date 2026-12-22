# SEO and tracking review (storefront)

State of `frontend-store` on 2026-12-21, read from the code. File paths are under `src/`.
Each finding is marked **Done** (already good), **Fix** (a real problem), or **Add** (missing).
The fixes are listed in priority order at the end.

## What is already good

- **Metadata:**
  - Every route has its own title, description, canonical URL and OG/Twitter tags.
  - Hreflang `ar-EG`, `en-EG` and `x-default` (→ `/ar`) are set in the HTML and in the sitemap (`lib/meta/seo-host.ts`).
  - Dashboard SEO fields (`metaTitleAr/En`, `metaDescriptionAr/En`, `imageAltAr/En`) feed product and category pages.
- **Private pages are noindex:**
  - Checkout, account, orders, login, register, forgot and reset are all `noindex, nofollow`.
  - So are search results (`/shop?q=`) and filtered lists (`?kind=`).
- **Redirects and 404s:**
  - Old product and category slugs redirect with a permanent 308.
  - Unknown pages return a real 404.
  - Category pages past the last page also return a 404.
- **Server rendering:** pages are server-rendered, so names, descriptions and category text are in the HTML that Google reads.
- **Structured data:**
  - Organization (`OnlineStore`, EGP, areaServed EG) and WebSite on every page.
  - BreadcrumbList on catalogue, product and info pages.
  - CollectionPage + ItemList on lists.
  - FAQPage on the home page.
- **Pages and assets:**
  - `<html lang dir>` is set per locale.
  - Images use `next/image`; the first images load with priority.
  - Fonts are self-hosted with `display: swap`.
  - Pagination has `rel=prev/next`.
- **`robots.txt`:** allows the site, blocks `/api/` and links the sitemap.

## Problems found

### 1. Sitemap: products are missing (biggest SEO gap)

- **Fix.** `app/sitemap.ts` lists home, shop, categories and info pages, but no product pages. The comment at line 12 still says products will "join once their page exists".
- The backend `GET /store/sitemap` already returns the active products (`store.service.ts:460-477`), so this is a small change. Use each product's `updatedAt` and its card image as an image entry.
- **Fix.** If the API fails, the sitemap quietly shrinks to two URLs. It should fail loudly instead.

### 2. Product pages have no Product structured data

- **Add.** Each product page should output `Product` + `AggregateOffer`:
  - `priceCurrency: EGP`, with `lowPrice`/`highPrice` taken from the visible packages (≤ 3000 EGP);
  - `offerCount`;
  - `availability` from stock;
  - the brand, image and description.
- This is what gets the price shown in Google results ("from 63 EGP"). Today only breadcrumbs exist (`products/[slug]/page.tsx:28,107`).
- **Add.** A product `FAQPage` built from the product's FAQ, and a `SearchAction` on WebSite (`/ar/shop?q={search_term_string}`) for the sitelinks search box.

### 3. Hidden text is missing from the HTML

- **Fix.** Text inside closed tabs and accordions is not in the server HTML, because Radix removes closed panels:
  - the product page's "How to top up/redeem" steps;
  - the product page's FAQ tab;
  - every FAQ answer except the first, on both the home page and product pages.
- Google never sees that text. Worse, the home FAQPage JSON-LD lists answers that aren't on the page, which Google treats as a mismatch.
- Fix: render the panels always and hide them with CSS (`forceMount` + `data-[state=closed]:hidden`). This needs a new `variant` in `components/ui/tabs.tsx` and `accordion.tsx`, never a copy.

### 4. Two `<h1>` and a duplicated description on product pages

- **Fix.** `product-view.tsx` renders the title twice (phone hero and desktop column, swapped by CSS) and the description twice. Google sees two H1s and repeated text.
- Keep one `h1` and one description in the HTML, and move it between layouts with CSS grid areas instead.

### 5. Titles carry few search words

- **Fix.** When the dashboard field is empty, a product's title falls back to `{name} · GameArc` (`messages/ar.json:452`) and the site title is just "GameArc".
- Egyptian buyers search things like:
  - "شحن ببجي"
  - "شدات ببجي بالجنيه"
  - "بطاقة ستيم مصر"
  - "كود بلايستيشن"
  - "سعر …"
- Better fallbacks:
  - top-ups: `شحن {name} في مصر بالجنيه | GameArc`;
  - gift cards: `بطاقة {name} – كود فوري بالجنيه | GameArc`;
  - descriptions that include the lowest price ("ابتداءً من 63 ج.م").
- Paginated pages (`?page=2`) should add "صفحة 2" to stay unique.
- **Fix.** The home page has no og:title/og:url, and the default share image is a 496×280 logo. Make one 1200×630 share image.

### 6. Locale redirect and duplicate hreflang header

- **Fix.** `/` goes to `/ar` with a 307 (temporary) chosen by browser language. Use a permanent redirect to `/ar` for bots, or set `localeDetection: false`.
- **Fix.** The next-intl middleware also sends its own `Link:` hreflang header with plain `ar`/`en` and `x-default` → `/`, which contradicts the HTML tags. Turn it off with `alternateLinks: false` in `i18n/routing.ts`.

### 7. Speed (Core Web Vitals)

- **Fix.** The locale layout reads a cookie (the theme), which makes every page dynamic. That means no cached HTML, and TTFB depends on the API every time. Moving the theme to a client script, or reading it only where needed, lets product and category pages use ISR (for example `revalidate: 60`).
- **Fix.** The product page is one big client component (package options alone are about 1,100 lines). Splitting the static parts (description, content, FAQ) into Server Components cuts the JavaScript on the most important page.
- Minor:
  - The hero uses a raw `<img>`.
  - The unused Cairo font files are still in `lib/fonts/files/`.

### 8. Smaller items

- The shop page past its last page should return a 404, as categories do.
- The order page title is a hard-coded "GameArc".
- The not-found page has no title.
- `robots.txt` can also block `/*/checkout` and `/*/orders/` to save crawl budget (noindex already covers them).

## Tracking: nothing is installed yet

There is no GTM, GA4, pixel, consent banner or `dataLayer` (checked with a full search). The Content-Security-Policy in `next.config.ts` (`script-src 'self'`, `connect-src 'self'`) would also block them all if they were added.

### Which pixels to add, and why

| Priority | Tool                                       | Why for GameArc                                                                                                                      |
| -------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1        | **Google Tag Manager + GA4**               | One container for everything below; GA4 ecommerce reports; free                                                                      |
| 1        | **Meta Pixel + Conversions API**           | Facebook + Instagram ads are still the main paid channel in Egypt; CAPI recovers purchases blocked by browsers                       |
| 1        | **TikTok Pixel + Events API**              | TikTok's adult ad audience in Egypt grew about 18% to about 57.5M, about 76% of adults, and fits gamers; the fastest-growing channel |
| 2        | **Google Ads conversion tag** (via GTM)    | Search ads on "شحن ببجي", "بطاقة ستيم" catch buyers ready to pay                                                                     |
| 2        | **Microsoft Clarity**                      | Free heatmaps and session replays: see where phone buyers stop on the product page                                                   |
| 3        | **Snap Pixel**                             | About 22M ad audience in Egypt, young users; add when you run Snap ads                                                               |
| 3        | **Google Search Console + Bing Webmaster** | Not pixels, but needed: submit the sitemap and watch indexing                                                                        |

### How to build it

1. **Consent first.** Add a small cookie banner (Arabic first) with Google Consent Mode v2: default "denied", "granted" after the buyer accepts.
   - Meta and TikTok don't read Google's consent signal, so the banner must gate their pixels itself.
2. **One `dataLayer` and the standard ecommerce events**, pushed from the code:
   - `view_item_list` on catalogue pages;
   - `view_item` when `ProductView` loads;
   - `select_item` when a package is picked;
   - `begin_checkout` on "اشترِ الآن" (where `saveDraft` runs);
   - `add_payment_info` at checkout;
   - `purchase` on the order page after payment.
   - Each event carries the product, package, price in EGP and the order id.
3. **Server-side `purchase`.** Send it from the backend payment webhook (once the payment is confirmed) to Meta CAPI, the TikTok Events API and the GA4 Measurement Protocol.
   - Use the same `event_id` as the browser event so each platform counts it once.
   - Hash the email and phone (SHA-256) before sending.
   - Only confirmed payments are counted, never abandoned checkouts.
4. **Allow the tracking hosts in the CSP:**
   - `googletagmanager.com`, `google-analytics.com` and Google Ads;
   - `connect.facebook.net`, `facebook.com`;
   - `analytics.tiktok.com`;
   - `clarity.ms`;
   - `sc-static.net`, `tr.snapchat.com`.
5. **Env vars:** `NEXT_PUBLIC_GTM_ID`, plus server-only `META_CAPI_TOKEN`, `TIKTOK_EVENTS_TOKEN` and `GA4_API_SECRET`. Never put tokens in the browser, and leave them empty on Dev so test orders don't pollute ad data.
6. **Never send personal data** (passwords, player IDs, codes) in any event.

## Order of work

1. Products in the sitemap. Then Search Console and Bing, and submit the sitemap.
2. Product + AggregateOffer JSON-LD (prices in results).
3. Render closed FAQ and how-to text in the HTML; one H1 per product page.
4. Better Arabic fallback titles and descriptions; a 1200×630 share image.
5. Turn off the next-intl `Link` header; make the root redirect permanent.
6. Consent banner + GTM + GA4 + the `dataLayer` events.
7. Meta Pixel + CAPI and TikTok Pixel + Events API, with server-side `purchase`.
8. Clarity; then Google Ads and Snap when campaigns start.
9. Speed: drop the cookie read from the layout (ISR), and split the product page client code.

Sources for the audience numbers:

- [Ahram Online](https://english.ahram.org.eg/News/583270.aspx)
- [DataReportal: Digital 2026 Egypt](https://datareportal.com/reports/digital-2026-egypt)

Sources for the tracking setup:

- [Meta: Conversions API with server-side GTM](https://developers.facebook.com/docs/marketing-api/conversions-api/guides/gtm-server-side)
- [TAGGRS: Consent Mode v2](https://taggrs.io/google-consent-mode-v2/)
