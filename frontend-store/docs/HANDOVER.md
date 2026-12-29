# GameArc storefront: handover

Where the storefront stands and how to build the pages next. Read this first in a new session, then [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) (rules) and [COMPONENTS.md](COMPONENTS.md) (inventory).

Last updated 2026-12-15.

## 1. Status

- **Design phase: complete.** Every component and design direction was approved on 2026-12-14 (commit `a64dc65`, the visual reference).
- **UI kit rebuilt on shadcn/ui (PR #16):** `src/components/ui/` holds the GameArc kit, restyled shadcn components styled with Tailwind only. The old `components/ds/`, `components/commerce/`, `components/store/` and the hand-written `src/styles/*.css` sheets are gone; the only stylesheet is `src/styles/globals.css`.
- **Catalogue and product components ported (PR #17):** `src/components/features/` (see COMPONENTS.md §2).
- **Home page cleared (2026-12-15):** `/[locale]` renders an empty `<main>`, ready to be built. No review pages remain.
- **Header, bottom bar and footer (2026-12-15):** built from a study of 17 Egyptian EGP stores (claude.ai design canvas "GameArc header and footer concepts", board "Study: 17 Egyptian EGP stores") and mounted in the locale layout: a pinned search rail like Games2Egypt and Midzila, browsing in a phone bottom bar like Midzila and Shiko, and a footer without invented blocks.
- **Not ported yet:** the parts listed in COMPONENTS.md §3 (hero carousel, rails, section headers, shortcuts, catalogue browser, search results, purchase summary and buy bar, order and account parts). Port each one when the page that needs it is built, using `a64dc65` as the reference.
- **Storefront pages: not built.** The data layer is ready ([DATA_LAYER.md](DATA_LAYER.md)); no page uses it yet.

## 2. Approved decisions

- **Look:** light theme (dark tokens exist); Noto Kufi Arabic for text, Changa for headings (`src/lib/fonts/index.ts`); the official logo lockup `public/brand/logo-lockup.png`.
- **Colour roles:** lime for primary actions and promotions only; royal for selection, focus and links; navy for text and dark surfaces.
- **Shapes:** pills for buttons, inputs, chips and tabs. Inputs are white and sit on the tinted field panel (`bg-field-panel`, `#eef2f8`).
- **Header:** the search rail (lime announcement bar; navy bar with logo, search, Track order and Log in; no section links). Built as `StoreHeader`, with `StoreFooter`.
- **Gift and top-up cards:** one `ProductCard`, a single look: the artwork floats whole in a 4:5 tile tinted by a blurred copy of itself, with the name and «يبدأ من» price beneath. Listings show the name and starting price only.
- **Category cards:** `CategoryCard`, `editorial` (default) and `framed`.
- **Product page:** layout D (banner as the page backdrop). Its markup is in `a64dc65` (`src/app/[locale]/product-review/review.tsx`). Purchase steps: Player ID → package → quantity, then summary and buy.
- **Rejected:** a «شحن مباشر بالآيدي» line under top-up names; a "polish" of the top-up card (moved favourite, stacked price, smaller badges, lifted tile); the recoloured `wordmark.png`; placeholder art for games without supplied artwork; `ProductRow` and the extra card looks (removed 2026-12-15).

## 3. Architecture

- **App:** `frontend-store/`, Next.js 16 App Router (breaking changes: read `node_modules/next/dist/docs/` first), React 19 with the React Compiler lint, next-intl (`ar` default and RTL, `en`), Tailwind 4, shadcn/ui (`radix-nova`, RTL on), radix-ui, lucide-react, TanStack Query. Port 3002.
- **Routing:** `src/app/[locale]/…`; `src/i18n/routing.ts`; `src/proxy.ts` handles the locale. The root layout sets `lang`, `dir`, the fonts, Radix `DirectionProvider`, next-intl and the query provider.
- **Copy:** `messages/ar.json` and `messages/en.json`. Interface words for feature components are in the `Store` namespace.
- **Styling:** Tailwind classes in the components. Tokens, keyframes and base styles only in `src/styles/globals.css` (`@theme`). No other `.css` files.
- **Components:** `src/components/ui/` = the basic kit only; store parts in `src/components/features/<feature>/`; shapes in `src/components/features/types.ts`.
- **Environments:** the store on your computer uses the Development API and catalogue; only Development and Production are lasting (`docs/DEVELOPMENT.md` at the repository root).
- **Data:** only `src/lib/connection/api-client.ts` calls the API. Server Components use `src/lib/api`, Client Components use `src/hooks`. Pages turn the API's bilingual data (`src/types/store.d.ts`) into the localised shapes in `features/types.ts`. See DATA_LAYER.md.
- **Search engines:** the store is always open to them (`src/app/robots.ts` allows all and points at `sitemap.xml`; pages with no text are `noindex`, and so is `/shop`, the search results, which the sitemap leaves out: each product is listed on the page of its own kind). Any internal preview page must call `notFound()` in production builds (`process.env.NODE_ENV === "production"`).

## 3a. API endpoints the store uses

All under `/api/v1` (backend `backend/src/routes.ts`). Call them from the server; keep tokens in `HttpOnly`, `Secure`, `SameSite=Lax` cookies (`docs/AUTH_AND_CHECKOUT_API.md` at the repository root). `?zone=EG` prices a read in a country.

| Area                            | Endpoint                                                                | For                                                                            |
| ------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Catalogue (public)              | `GET /store/zones`                                                      | countries the store sells in                                                   |
|                                 | `GET /store/home`                                                       | home: slides, categories, featured products, category rows                     |
|                                 | `GET /store/shop`                                                       | store page: offers, best sellers, newest, SEO texts                            |
|                                 | `GET /store/categories`                                                 | categories that have products                                                  |
|                                 | `GET /store/categories/:slug`                                           | a category and its products, paged; `kind`; `{redirect}` for old slugs         |
|                                 | `GET /store/products`                                                   | every product, paged: search `q`, `kind` (`TOPUP` / `GIFT_CARD`), `limit` ≤ 48 |
|                                 | `GET /store/products/:slug`                                             | product page: regions and packages; `{redirect}` for old slugs                 |
|                                 | `GET /store/pages/:key`                                                 | about, terms, privacy, refund, delivery, contact (HTML in both languages)      |
|                                 | `GET /store/sitemap`                                                    | sitemap.xml                                                                    |
|                                 | `GET /store/avatars`                                                    | avatars a customer can pick                                                    |
|                                 | `GET /settings/public`                                                  | store name, support and social links, maintenance                              |
| Purchase (public, rate limited) | `POST /orders/verify-player`                                            | check a Player ID: `{valid, playerName, message, supported}`                   |
|                                 | `GET /orders/servers`                                                   | servers for a package (send `listId` with the order)                           |
| Sign-up and sign-in             | `POST /auth/register/send-otp`, `POST /auth/register`                   | sign up with an SMS code, signed in at once                                    |
|                                 | `POST /auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/logout-all` | session                                                                        |
|                                 | `POST /auth/forgot-password`, `/auth/reset-password`                    | reset by emailed link                                                          |
|                                 | `POST /auth/email/send-code`, `/auth/email/verify`                      | verify the account email                                                       |
|                                 | `POST /auth/recover/send-code`, `/auth/recover/verify`                  | take back an account by email code (e.g. at checkout)                          |
| Checkout                        | `POST /checkout` (header `Idempotency-Key`)                             | new customer: account + order in one request, returns `paymentUrl`             |
|                                 | `POST /orders`                                                          | signed-in customer places an order, returns `paymentUrl`                       |
| Orders (signed in)              | `GET /orders/me`, `GET /orders/me/:id`                                  | order history and one order (status, gift codes once delivered)                |
|                                 | `POST /orders/me/:id/pay`, `POST /orders/me/:id/cancel`                 | payment link again; cancel an unpaid order                                     |
| Account (signed in)             | `GET /users/me`, `PATCH /users/me`, `POST /users/me/password`           | profile and password                                                           |

Cashly returns the customer to `{APP_URL}/orders/{orderId}`, so the store needs that page. Not for the store: admin routes, `/auth/admin/login`, and the server-to-server webhooks. The backend has no endpoints for favourites, saved game accounts or a cart.

## 4. Working rules

1. **Branches:** never commit to or push `main` or `dev`. Each change gets its own branch from the latest `origin/dev` (`feat/…`, `fix/…`, `chore/…`) and reaches `dev` by a pull request the user merges. Commit only with the user's approval. Never deploy without approval.
2. **Mobile first:** base classes are the phone layout (~375px); `sm:`/`md:`/`lg:` and container queries add the larger layouts. Every action must stay reachable on a phone.
3. **Tailwind only:** no per-component `.css`. Hand-written CSS only when Tailwind can't express it, and only in `globals.css`. Use the tokens, never hard-coded colours a token covers.
4. **Reuse:** assemble pages from `ui/` and `features/`. Never rebuild or restyle a kit piece. A new look is a new `variant` of the existing component; make a new component only for a need nothing covers.
5. **Arabic RTL first, English LTR equally complete:** logical properties (`ms-`, `pe-`, `start-`…), `rtl:` flips for directional icons only, never mirror logos or artwork, `Ltr` / `<bdi>` for Latin names, prices, IDs and codes, EGP with Latin digits.
6. **Artwork** is shown whole and never recreated, cropped, stretched, recoloured or overlaid. Never show the `$00` / `FLAG` template placeholders. Never use placeholder game art on real pages.
7. **Never invent** business claims, prices, discounts, availability, delivery times, guarantees or refund policies. Show a discount only when a real `compareAtPrice` is higher. Never ask for a game password.
8. **Don't change** the backend, database, API contracts or the admin app (`frontend/`) without approval.
9. **Checks:** while the user is iterating on UI details, just make the edits. Run `npm run check` (typecheck + lint) before a commit, and `npm run build` for larger changes.

## 5. Recommended order for building the pages

1. **App shell:** done for the header and footer (in `app/[locale]/layout.tsx`). Still to do: `Toaster`, not-found and error pages on the kit `Empty`, and the pages the header links to (`/track`, `/login`, `/account`, `/products`).
2. **Home** (`GET /store/home`): hero carousel, rails of `ProductCard`, category cards, promo banners. Port the missing parts first (COMPONENTS.md §3).
3. **Categories and the shop** (`/categories`, `/categories/:slug`, `/shop`): `CategoryCard`, section headers, the catalogue browser with `ProductCard`, `Pagination`.
4. **Search** (`/shop?q=`): the header search and a results page with an `Empty` state.
5. **Product page, top-up** (`/products/:slug`), built: layout D from `ProductHeader`, `GameIdField`, `PackageOptions`, `QuantityStepper`, a summary and buy bar, `ProductInfo`, related `ProductCard`s.
6. **Product page, gift card:** built, the same page with the "tile" package look (the API sends no face value, so `GiftCardOptions` is not used yet).
7. **Checkout** (`/checkout?product=:slug`), built: the choice comes from the product page through localStorage (`lib/purchase/draft.ts`, one hour; `features/order/resume-order.tsx` leads back to it from every page but product pages); signed out, the "New account" / "Log in" tabs reuse the sign-in forms (emailed code), then Pay places `POST /orders` and goes to Cashly. Was planned as: sign-in and OTP (`PhoneInput`, `InputOTP`), order review, then the order is created and the customer goes to Cashly (`docs/AUTH_AND_CHECKOUT_API.md`).
8. **Order status** (`/orders/:id`), built for the signed-in owner (polls while the order moves; "pay" opens Cashly directly, or cancel, while unpaid). Guest tracking (`/track`) is still to do. Planned: progress, order info, payment status, gift codes.
9. **Account** (`/account`), built: a navy profile band (verified email, member since, order counts that open the filtered list), orders with status chips (`?status=`), details (name, phone) and password change (`?tab=`), sign out, and help (WhatsApp, contact). Every API answer on the store is a toast (`useErrorToast`), never a box in the page. No wallet, points, favourites or saved game accounts: the backend has none.
10. **Content pages** (`/pages/:key`), SEO (sitemap, metadata), then a final RTL/LTR, phone and accessibility pass.

## 6. UI/UX audit fixes (2026-12-24, on a branch, waiting for approval)

- **Headings:** two sizes on phones (24px titles, 20px sections) and two on computers (32px, 24px). No customer text under 12px.
- **Phones:** the settings row under the lime strip and the bottom tab bar on every page stay (merging and hiding them was tried and rejected by the owner). The tab bar is frosted glass, full width and fixed to the bottom (a floating pill was rejected); the open tab has a small lime capsule behind its icon that slides.
- **Home, "Most popular"** (`_components/home-popular.tsx`): a numbered top five, each number on its own line over the card (chosen by the owner from three looks).
- **Cards** (`product-card.tsx`): the owner's choice after several looks: the name, then the price and the countries' flags on one line, and a white badge with a coloured disc for each kind. Rejected on the way: "+n", dots or a fading flag for more countries, round cut flags, a framed card. The Saudi flag's text is fitted inside the flag. Each region tile shows its own starting price. Gift cards sold in two currencies get one tab per currency.
- **Sold out:** "Not available now" everywhere, with similar products first on the page.
- **Orders:** a refused payment says so in the list and on the order. The pay button stays in the order card, under the total, never at the top; no order number or back link above the status.
- **Several codes:** a supplier can send one package as several cards in one line ("A + B"). `lib/utils/split-codes.ts` shows each alone with its own copy button and a note, only when the parts have the same shape; the stored value is untouched.
- **Pages:** `/faq` (the dashboard's home questions), popular products on the 404 page, tables as cards on phones (`lib/utils/page-html.ts`).
- **Store page:** search, type and page live in the address through `nuqs` (`shop/_components/shop-browser.tsx`): only the products change, no page load, and the title band never changes. Search shows its results only; Enter in the header opens `/shop?q=`.
- **Search:** a word with "ال" finds the same as without it (`backend/src/modules/store/store.search.ts`).
- **Artwork** (cards with `FLAG`/`$00`, English banners, package pictures) comes from the owner; nothing was redrawn.
