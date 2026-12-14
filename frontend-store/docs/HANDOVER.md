# GameArc storefront: handover

Where the storefront stands at the end of the design phase, and how to build the pages next. Read this first in a new session, then [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) (rules) and [COMPONENTS.md](COMPONENTS.md) (inventory).

Written 2026-12-14, on branch `dev`.

## 1. Status

- **Design phase: complete.** Every UI component and design direction is approved by the user, consolidated into one component per family with appearances as `variant`s, documented, and checked (`npm run check`, `npm run build`, screenshots of every review page before and after consolidation, the production 404 gate).
- **Storefront pages: not built.** The home page at `/[locale]` is still the old placeholder. No page talks to the API yet.
- **Next phase:** assemble the real storefront from the approved components. Do not redesign components. Make a new component only for a real need nothing in COMPONENTS.md covers; a new look for an existing one is a new variant of it.

## 2. Approved decisions

- **Look:** light theme; Cairo for text, Changa for headings; the official logo lockup `public/brand/logo-lockup.png`.
- **Colour roles:**
  - lime is for primary actions and promotions only;
  - royal is for selection, focus and links;
  - navy is for text and dark surfaces.
- **Shapes:** pills for buttons, inputs, chips and tabs. Inputs sit on the tinted surface `#eef2f8`.
- **Foundational kit:** locked (`src/components/ds/`, `src/styles/ds*.css`); every family is shown on `/design-review`.
- **Header:** the user's own design (lime announcement bar, navy bar with logo, search, Track order and Log in, white row of pill links). Not to be redesigned; not yet a component.
- **Gift and top-up cards:** one `ProductCard`, default variant `floating`. The artwork floats whole in a 4:5 tile tinted by a blurred copy of itself, with the name and «يبدأ من» price beneath. Listings show the name and starting price only.
- **Category cards:** `plate` (default), `editorial` and `spotlight` are all approved and kept. The live choice is still open.
- **Product page:** layout D (banner as the page backdrop) is the default; A, B and C are kept on `/product-review`. Purchase steps: Player ID → package → quantity, then summary and buy.
- **Options:** `PackageOptions` (`card`), gift card amounts, `RegionSelect`, `AccountPanel` (Player ID; never a password). Approved 2026-12-14.
- **Storefront parts:** all approved 2026-12-14:
  - shortcuts (neutral outline);
  - section headers;
  - rails;
  - hero carousel and promo banners;
  - search rows;
  - catalogue browser;
  - product header;
  - quantity field;
  - order summary and buy bar;
  - product info tabs.
- **Rejected:**
  - a «شحن مباشر بالآيدي» line under top-up names;
  - a "polish" of the top-up card that moved the favourite, stacked the price, shrank the badges and lifted the tile;
  - recoloured `wordmark.png`;
  - placeholder art for games without supplied artwork.

## 3. Architecture

- **App:** `frontend-store/`, Next.js 16.5.1 App Router (breaking changes from older Next: read `node_modules/next/dist/docs/` first), React 19 with the React Compiler lint, next-intl (`ar` default and RTL, `en`), Tailwind 4 plus the design system's own CSS, radix-ui, lucide-react. Port 3002.
- **Routing:** `src/app/[locale]/…`; `src/i18n/routing.ts`; `src/proxy.ts` handles the locale. Message files are in `messages/ar.json` and `messages/en.json`; component copy lives in the components' own text tables (`commerce/i18n.tsx`, `commerce/copy.ts`, `usePdpText`).
- **Design system:**
  - `src/components/ds/`: the kit.
  - `src/components/commerce/`: the store components, one family per file.
  - `src/styles/`: one sheet per family, imported by each page in the order given in COMPONENTS.md.
  - Everything is scoped under `.ds`, set by `DsRoot`.
- **Data:** components take `CatalogueProduct` / `CatalogueCategory` and other shapes from `commerce/types.ts`, which mirror the backend's store service (`backend/src/modules/store/store.service.ts`). The public store API is served by `store.routes.ts`:
  - `GET /zones`, `/home`, `/categories`, `/categories/:slug`, `/shop`, `/products`, `/products/:slug`, `/pages/:key`, `/avatars`, `/sitemap`.
  - Auth and checkout (order → Cashly payment page → back to `/orders/{id}`) are described in `docs/AUTH_AND_CHECKOUT_API.md` at the repository root.
  - The API URL is server-only (`API_URL`); the store has no `NEXT_PUBLIC_*` variables.
- **Production gate:**
  - `STORE_INDEXING=on` is set only on the public production build (`src/config/site.ts`, `allowIndexing`).
  - Every internal review page calls `notFound()` when it is on. Verified 2026-12-14: all ten review URLs answer 404 in such a build.
- **Review pages (permanent visual reference; keep them working):**
  - `/design-review`: the kit.
  - `/commerce-review`: every commerce family and its kept variants.
  - `/product-review`: product page layouts A–D.
  - `/options-review`: the option components.
  - `/storefront-review`: the ten storefront components.
  - Each in `ar` and `en`. They use simulated data in each route's `_data.ts` and `public/review/`.
- **Legacy:** `src/components/store/*` and `src/components/ui/button.tsx` predate the design system. The placeholder home and not-found pages use them. Replace them, then delete them.

## 4. Implementation rules

1. Read DESIGN_SYSTEM.md before any UI work. The code is the source of truth; keep the docs in step with it.
2. Assemble pages from existing components. Use the default variant unless the page needs another. Never restyle the kit or an approved component.
3. A new look means a new `variant` on the existing component. Never copy a component. Never delete a variant because it is not the default.
4. Arabic RTL first, English LTR equally complete:
   - logical CSS properties only;
   - `.ds-dir` on directional icons;
   - never mirror logos or artwork;
   - `<bdi>` / `Ltr` for Latin names, prices, IDs and codes;
   - EGP with Latin digits.
5. Artwork is shown whole and is never recreated, cropped, stretched, recoloured or overlaid. Never show the `$00` / `FLAG` template placeholders. Never invent game instructions or screenshots.
6. Never invent business claims, prices, discounts, availability, delivery times, guarantees, response times or refund policies. Show a discount only when a real `compareAtPrice` is higher.
7. Never ask for a game password.
8. Review and preview pages:
   - stay behind the `allowIndexing` gate;
   - use clearly simulated data;
   - never send real orders, payments, emails, SMS or provider lookups.
9. Do not change the backend, database, API contracts or the admin app (`frontend/`) without the user's approval.
10. Work on `dev`. Run `npm run check` (and `npm run build` for larger changes) before saying a task is done. Commit only with approval. Never push to `main`. Never deploy without approval.

## 5. Remaining work

See DESIGN_SYSTEM.md §13. In short:

- the real pages and their API wiring (catalogue, search, Player ID lookup, checkout through Cashly, order status, gift codes);
- the header and footer as components;
- the live category card variant;
- the top-up art ratio;
- removing the legacy components;
- favourites and saved accounts, which need backend support first.

## 6. Recommended order for building the pages

1. **App shell:**
   - a shared `(store)` layout with `DsRoot`, `CommerceProvider`, the stylesheet imports, `Toaster`;
   - the approved header as a component (announcement from store settings, search, Track order, Log in, nav links) and a footer;
   - not-found and error pages on the kit `EmptyState`.
2. **Home** (`GET /home`): `HeroCarousel`, `ShortcutRail`, `RailSection`s of `ProductCard`, `CategoryGrid`, `PromoBanner` / `CampaignPair`. Remove the legacy components here.
3. **Categories and the shop** (`/categories`, `/categories/:slug`, `/shop`): `CategoryGrid`, `SectionHeader`, `CatalogueBrowser` with `ProductCard`, `Pagination`.
4. **Search** (`/products?q=`): the header `SearchField` with the `SuggestionPanel`, and a results page with `SearchResultList` and an `EmptyState`.
5. **Product page, top-up** (`/products/:slug`): layout D, made of `ProductHeader`, `PurchaseFlow` (`AccountPanel` → `PackageOptions` → `QuantityField`), `OrderSummary`, `BuyBar`, `ProductInfo`, and related `ProductCard`s.
6. **Product page, gift card:** the same page with `GiftCardOptions` (`RegionSelect` + `GiftDenominationCards`).
7. **Checkout:**
   - sign-in and OTP with the kit `PhoneField` and `OtpField`;
   - the order review with `CheckoutSummary`;
   - the order is created, then the customer goes to Cashly.
   Follow `docs/AUTH_AND_CHECKOUT_API.md`.
8. **Order status** (`/orders/:id`, Track order): `OrderProgress`, `OrderInfo`, `PaymentStatus`, `GiftCode`, `DeliveryInfo`.
9. **Account:** order history (`OrderCard` / `OrderRow`) and profile. Favourites and saved game accounts wait for backend support.
10. **Content pages** (`/pages/:key`), SEO (sitemap, metadata), then a final RTL/LTR, phone and accessibility pass on every page.
