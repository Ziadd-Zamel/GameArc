# Analytics and tracking

GameArc keeps two kinds of tracking that never mix:

1. **First-party visitor analytics** (our own database). The store sends anonymous events to our API; the
   dashboard's Analytics section shows visits per product, funnels and each visitor's path through the store.
   - No names, emails, phones, player IDs, passwords or codes are ever stored in these events.
   - A visitor is a random id in the `ga_vid` cookie (a year); a visit is `ga_sid` (ends after 30 minutes idle).
   - Events hold no IP address. They are kept for a year. Known crawlers are not counted.
   - Test orders are not sales: they appear in no report.
2. **Ad and analytics pixels** (GTM, GA4, Meta, TikTok, Google Ads, Snap). The admin adds them in the dashboard
   (Analytics → Pixels). Each pixel runs on every page or only on chosen pages (product, category, any path), and
   always on (the owner's decision; the privacy policy says so), only after the page has loaded and is idle.
   - Purchases are also sent from the server (Meta Conversions API, TikTok Events API, GA4 Measurement Protocol)
     once the payment is confirmed, with the same event id as the browser event so each platform counts it once.
     Each purchase is sent once; if a platform is down at that moment it is not sent again.
   - Never started on login, register, password, account, checkout and order pages. One already running from an
     earlier page stays in the tab until the next full page load, so whoever can edit the GTM container can run code
     in the store: give GTM access only to people trusted like dashboard admins.
   - In GA4, turn off "Page changes based on browser history events" (Enhanced measurement): the store sends page
     views itself. Add GA4 either here or inside GTM, never both, or everything counts twice.

## Data model (Prisma)

```prisma
enum PixelPlatform { GTM GA4 META TIKTOK GOOGLE_ADS SNAP }
enum PixelScope { ALL PAGES }
enum VisitorEventType { PAGE_VIEW VIEW_ITEM SELECT_PACKAGE BEGIN_CHECKOUT PURCHASE }

model TrackingPixel {
  id              String        @id @default(uuid())
  platform        PixelPlatform
  name            String        // admin label, e.g. "Main Meta pixel"
  pixelId         String        // GTM-XXXX, G-XXXX, Meta numeric id, TikTok code, AW-XXXX, Snap id
  conversionLabel String?       // Google Ads purchase conversion label
  serverToken     String?       // encrypted: Meta CAPI token / TikTok Events API token / GA4 API secret. Never returned
  testEventCode   String?       // Meta / TikTok test event code (while testing in their Events Manager)
  scope           PixelScope    @default(ALL)
  paths           String[]      // when scope = PAGES: "/top-ups/pubg-mobile", "/gift-cards/*" (old "/products/…" rules still match)
  isActive        Boolean       @default(true)
}

model VisitorEvent {
  id, type, visitorId, sessionId, path, locale, productId?, packageId?, orderId?, value? (EGP),
  referrer? (host only), source?, medium?, campaign?, device? (mobile|tablet|desktop), userId? (purchases), createdAt
}
```

`Order.tracking` and `CheckoutSession.tracking` (JSON) keep the ad click ids of the visit that placed the order
(`fbp`, `fbc`, `ttp`, `ttclid`, `gclid`, `gaClientId`, `visitorId`, `sessionId`, `userAgent`), so the server-side
purchase can be matched to the ad. Also the IP. Once the purchase is reported (or after a week
unpaid) everything but `visitorId` and `sessionId` is deleted from the order.

## API

All paths are under `/api/v1`. Dates are ISO strings; `from`/`to` are `YYYY-MM-DD` (inclusive, Cairo time),
default the last 30 days. Money is EGP as a number.

### Store (public)

- `GET /store/tracking` → `{ pixels: [{ id, platform, pixelId, conversionLabel, scope, paths }] }` (active only).
- `POST /store/events` → `204`. Only from the store's server (`X-Store-Key`, when `STORE_SERVER_KEY` is set). 60 batches a
  minute and 5,000 a day per IP, apart from the general limit. Body:

  ```json
  {
    "visitorId": "v_…",
    "sessionId": "s_…",
    "device": "mobile",
    "events": [
      {
        "type": "PAGE_VIEW",
        "path": "/top-ups/pubg-mobile",
        "locale": "ar",
        "referrer": "google.com",
        "utm": { "source": "facebook", "medium": "cpc", "campaign": "ramadan" }
      },
      {
        "type": "VIEW_ITEM",
        "path": "/top-ups/pubg-mobile",
        "productSlug": "pubg-mobile",
        "value": 53
      },
      {
        "type": "SELECT_PACKAGE",
        "path": "/top-ups/pubg-mobile",
        "productSlug": "pubg-mobile",
        "packageId": "…",
        "value": 259
      },
      {
        "type": "BEGIN_CHECKOUT",
        "path": "/top-ups/pubg-mobile",
        "productSlug": "pubg-mobile",
        "packageId": "…",
        "value": 259
      }
    ]
  }
  ```

  `PURCHASE` is never accepted from the browser: the server records it when the payment is confirmed.

### Dashboard (admin; permission `analytics:read`, pixels need `settings:write`)

- `GET /analytics/overview?from&to` →
  ```ts
  {
    totals: { visitors; sessions; pageViews; productViews; checkouts; purchases; revenue; conversionRate },
    daily: { date: string; visitors; pageViews; productViews; checkouts; purchases; revenue }[],
    sources: { source: string; visitors; purchases; revenue }[],   // "direct" when none
    devices: { device: string; visitors }[],
    topPages: { path: string; views; visitors }[],
    funnel: { visitors; productViewers; packageSelectors; checkoutStarters; buyers }
  }
  ```
- `GET /analytics/products?from&to&q&sort` → `{ items: ProductStat[] }` where
  `ProductStat = { productId; slug; nameEn; nameAr; imageUrl; kind; views; visitors; selects; checkouts; purchases; revenue; conversionRate }`
  (`sort`: `views` default, `purchases`, `revenue`, `conversion`).
- `GET /analytics/products/:id?from&to` →
  `{ product: { id; slug; nameEn; nameAr; imageUrl; kind }, totals: { views; visitors; selects; checkouts; purchases; revenue; conversionRate }, daily: [...same as overview daily], packages: { packageId; nameEn; nameAr; selects; checkouts; purchases; revenue }[], sources: [...] }`
- `GET /analytics/sessions?from&to&productId&outcome&page&pageSize` (`outcome`: `all` | `checkout` | `purchase` | `bounce`) →
  `{ items: SessionRow[]; total; page; pageSize }` where
  `SessionRow = { sessionId; visitorId; startedAt; endedAt; durationSec; events; pages; device; source; landingPath; products: { id; nameEn; nameAr }[]; checkout: boolean; purchased: boolean; revenue; returning: boolean }`
- `GET /analytics/sessions/:sessionId` → `{ session: SessionRow, visitorSessions: number, events: { id; type; path; at; product?: { id; nameEn; nameAr; slug }; package?: { id; nameEn; nameAr }; orderNumber?: number; value?: number }[] }`
- Pixels:
  - `GET /tracking-pixels` → `{ items: PixelView[] }`
  - `POST /tracking-pixels` body `PixelBody` → `PixelView`
  - `PATCH /tracking-pixels/:id` body `Partial<PixelBody>` → `PixelView`
  - `DELETE /tracking-pixels/:id` → `204`
  - `PixelBody = { platform; name; pixelId; conversionLabel?: string | null; serverToken?: string | null; testEventCode?: string | null; scope: "ALL" | "PAGES"; paths: string[]; isActive: boolean }`
    (`serverToken`: a string sets it, `null` clears it, left out keeps it).
  - `PixelView = PixelBody without serverToken + { id; hasServerToken: boolean; createdAt; updatedAt }`.

## Store events

| Event            | When                                                          | Pixels get                                                                       |
| ---------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `PAGE_VIEW`      | every route change                                            | GA4 `page_view`, Meta `PageView`, TikTok `page()`                                |
| `VIEW_ITEM`      | product page opens                                            | GA4 `view_item`, Meta `ViewContent`, TikTok `ViewContent`                        |
| `SELECT_PACKAGE` | a package is picked                                           | GA4 `select_item`, TikTok `ClickButton`                                          |
| `BEGIN_CHECKOUT` | "Buy now"                                                     | GA4 `begin_checkout`, Meta `InitiateCheckout`, TikTok `InitiateCheckout`         |
| `PURCHASE`       | order page after payment (browser) + payment webhook (server) | GA4 `purchase`, Meta `Purchase`, TikTok `CompletePayment`, Google Ads conversion |

Every event is also pushed to `window.dataLayer` (GA4 ecommerce shape) so GTM can use it.
