# GameArc storefront design system

This document is the permanent record of the approved storefront design. **The code is the source of truth**: this document says what is approved, where it lives and which rules any new work must follow. When the code and this document disagree, the code wins, and this document must be corrected.

Every component, with its variants, props and usage, is listed in [COMPONENTS.md](COMPONENTS.md); the project status and build order are in [HANDOVER.md](HANDOVER.md).

Last updated: 2026-12-14, on branch `dev`.

## 1. Status

| Layer | Status | Where |
| --- | --- | --- |
| Logo, colours, typography, tokens | **Approved, locked** | `src/styles/ds.css` |
| Foundational UI kit (buttons, inputs, search, specialised inputs, selection, tabs, badges and chips, alerts, toasts, dialogs, tooltips, popovers, accordions, empty states, navigation, loading) | **Approved, locked** | `src/components/ds/`, `src/styles/ds-kit.css`, `src/styles/ds-refine.css` |
| Header | **Approved, locked** (the user's own design, see §6) | not yet built as a component |
| Provisional `Card` primitive | Deferred, not approved | `src/components/ds/card.tsx` (not shown on any page) |
| Commerce components (cards, options, product page, storefront parts) | **Approved 2026-12-14.** Consolidated into one component per family; the approved look is each family's default variant, alternatives are kept as variants | `src/components/commerce/`, `src/styles/{commerce,cards,topup-card,category-card,product-art,pdp,options,storefront}.css` |
| Remaining phase 2 parts (account, orders, payment, trust blocks) | Kept proposals, for pages not built yet | `src/components/commerce/{account,order,payment,info}.tsx` |

Do not redesign, restyle or replace anything marked locked or approved. Pages are assembled from these components; a new component is made only for a real need nothing here covers. A new look for an existing component is a new `variant` of it, never a copy.

## 2. Review pages (internal, development only)

| Route | Shows |
| --- | --- |
| `/ar/design-review`, `/en/design-review` | The approved foundational kit, with its checklist in `_board/manifest.md` |
| `/ar/commerce-review`, `/en/commerce-review` | Every commerce family and its kept variants (phase 2), with its checklist in `_showcase/manifest.md` |
| `/ar/product-review`, `/en/product-review` | The product page preview: layouts A–D, D is the default (kept) |
| `/ar/options-review`, `/en/options-review` | The four product page option components (approved 2026-12-14, §9.5) |
| `/ar/storefront-review`, `/en/storefront-review` | Ten storefront components (approved 2026-12-14, §9.6) |

These five pages are the permanent visual reference of the design system. Keep them working when a component changes; never delete one.

Every review page calls `notFound()` when `allowIndexing` is true (`STORE_INDEXING=on`), which is set only on the public production build (`src/config/site.ts`). This is an environment control, not a robots directive. They use isolated, clearly labelled simulated data only: nothing sends an order, payment, email, SMS or provider lookup.

## 3. Brand

- **Logo:** the official icon + wordmark lockup, `public/brand/logo-lockup.png` (navy controller and "GAME", lime "ARC"). Never use `public/brand/wordmark.png`, which is a recoloured, unofficial version.
- **Colours:** navy `#0B1F3D`, deep blue `#0A2D5B`, royal `#2E6FD6`, lime `#B6E63E`, teal `#00A88E`, deep teal `#072A2F`, off-white `#F8FAFC`.
- **Fonts:** Cairo for body text (self-hosted with corrected metrics), Changa for headings.
- **Themes:** light is the main theme. The admin dashboard's dark colours are the store's dark theme (page `#070D1A`, surface `#0F1729`, raised `#141E33`, field `#162036`, header `#0A1222`).

## 4. Colour roles (rules, not suggestions)

- **Lime:** primary actions only (lime gradient `#c4ef55 → lime`, navy text). Also the "open" state of the accordion indicator.
- **Royal:** selection, focus, secondary actions and links. Focus is a 2px royal ring with a 2px white gap (`--focus-ring`); fields use a 2px royal border with no glow.
- **Navy:** text, and dark surfaces such as tooltips. Never a primary button colour in the light theme.
- **Status:** success teal `#0A7A66` on `#E7F6F2`; warning `#A3540A` on `#FDF3E3`; error `#C0262F` on `#FDEEEE`; info `#1F56B0` on `#EDF3FD`.
- **Text contrast:** at least 4.5:1 for all text except disabled controls, which WCAG exempts. The muted text is `#59667D` (5.5:1 on white).

## 5. Geometry and tokens

All tokens live in `src/styles/ds.css`, scoped under `.ds`. Never hard-code a colour, radius or font size that a token already covers.

- **Pill (`--r-pill`, 9999px):** buttons, every single-line input, search, chips, badges, tabs, segmented controls, icon buttons (circular).
- **Non-pill radii:** checkbox 6, OTP cells and icon containers 12 (`--r-cell`), alerts and toasts 16, cards, menus and popovers 18 (`--r-card`), textarea 20, wrapping read-only fields 22, dialogs and sheets 24.
- **Heights:** buttons and inputs 32 / 40 / 44. Touch targets are at least 44px, using an invisible hit area where the control is smaller.
- **Spacing:** 4-point scale `--s-1`…`--s-20`.
- **Type scale:** 12, 13, 14, 15, 16 (body), 17 (card and section titles), 20 (dialog titles).
- **Shadows:** `--shadow-1` (resting), `--shadow-2` (raised), `--shadow-3` (overlays).
- **Motion:** 120 / 180 / 260ms. Everything honours `prefers-reduced-motion`.

## 6. Locked foundational components

The approved behaviour of each family (see `src/components/ds/` and the design-review page for every variant):

- **Buttons:** fully rounded pills, circular icon buttons, lime gradient primary with a calm navy shadow, hairline royal ring on secondary, light grey resting fill on ghost icon buttons. Side padding 22/16/28.
- **Inputs:** white fill with a transparent border at rest. They are always placed on a tinted surface (`#eef2f8`). The fill never changes on hover, focus or error. Focus is a clean 2px royal border. No floating labels.
  - **Phone:** one LTR field showing the Egyptian flag, a fixed +20 and the number. No country dropdown.
  - **Player ID:** verify is a separate pill button outside the field. Leading zeros are preserved and the value is LTR.
  - **Search:** rounded, icon at the start, lime text-only "بحث / Search" button attached flush at the end; no focus border.
- **Selection:** checkbox, radio, radio cards, switch, segmented. Selection is never shown by colour alone.
- **Tabs:** track, pills, underline.
- **Badges and chips:** status, availability, promo, product type; filter chips are `aria-pressed` toggles.
- **Feedback:** inline alerts; toasts (six tones, max three, pause on hover and focus); dialogs (four layouts, four sizes, alertdialog for confirmations); empty states with 16 original illustrations.
- **Floating:** navy tooltips with logical start/end sides; popovers that become the bottom sheet below 640px; data-driven Player ID help.
- **Accordion:** the signature rounded tiles with a circular plus that turns into a lime minus.
- **Navigation and loading:** breadcrumbs, pagination, steppers, menus, spinners, progress, skeletons.
- **Header (the user's own design, not to be redesigned):**
  - a lime announcement bar with a white "learn more" pill;
  - a navy bar with the reversed side-by-side logo, a white search field with a lime "Search" button, an outline "Track order" pill and a white "Log in" pill;
  - a white row of centred pill links (Home active in lime, then Store, Categories).

## 7. Arabic-first and bidirectional rules

- Arabic (`ar`, RTL) is the primary interface; English (`en`, LTR) must be equally functional.
- Use CSS logical properties (`inset-inline-start`, `margin-inline`, `padding-inline`), never left/right.
- Directional icons (chevrons, arrows) get `.ds-dir`, which mirrors them in RTL. **Logos, product artwork, brand marks and non-directional icons are never mirrored.**
- Wrap Latin names, prices, identifiers and codes in `<bdi>` or `Ltr` (`ds/root`). Player IDs, order numbers and gift card codes are always LTR. Mixed-language titles use `dir="auto"`.
- Prices use Latin digits with Egyptian formatting (`ar-EG-u-nu-latn` / `en-EG`), as on Egyptian receipts.
- Horizontal rails scroll in the reading direction: in RTL the first item is on the right and "next" moves left.

## 8. Content rules

- Never invent business claims: delivery times, response times, guarantees, refund policies, customer counts, ratings, certifications, loyalty points or discounts.
- Only show a discount when a real `compareAtPrice` is higher than the price.
- Mock data in review pages is clearly simulated. Order numbers and codes are fake. No real customer data.

## 9. Commerce layer (approved 2026-12-14)

Architecture (each layer only uses the ones above it):

1. **Foundational primitives:** `src/components/ds/*` (locked).
   Shared commerce foundations: `types.ts`, `i18n.tsx`, `copy.ts`, `art.tsx`, `product-art.tsx`, `price.tsx`, `meta.tsx`, `flags.tsx`.
2. **Product artwork assets:** supplied separately by the user as finished images. The website never recreates, decorates, stretches, mirrors or overlays them.
3. **Commerce cards and rows:** `product-card.tsx` (gift and top-up), `product-row.tsx`, `category-card.tsx`, `shortcut.tsx`, `options.tsx` (packages, amounts, region, Player ID).
4. **Commerce compositions:** `pdp.tsx`, `purchase.tsx`, `content.tsx`, `search.tsx`, `catalogue-browser.tsx`, `payment.tsx`, `account.tsx`, `order.tsx`, `info.tsx`.
5. **Collections and sections:** `src/components/commerce/section.tsx` and `banner.tsx`.
6. **Pages:** not built yet (see HANDOVER.md for the order).

**One component per family.** Each family has one public component and a `variant` prop; the approved look is the default. Consolidated on 2026-12-14 with no visual change (checked by full-page screenshots of every review page, before and after):

| Was | Now |
| --- | --- |
| `GiftCard`, `TopupCard`, the phase 2 gift/top-up card proposals, `FeaturedProductCard`, `RecentItem` | `ProductCard` (`floating` default; `footer`, `inset`, `minimal`, `clean`, `cta`, `panel`, `featured`, `mini`) |
| `SearchResultItem`, `SearchResultRow`, the vertical card proposals | `ProductRow` (`search` default; `dense`, `compact`, `horizontal`, `recommended`, `wishlist`) |
| `GenreCard`, `GenreGrid`, the category card proposals | `CategoryCard`, `CategoryGrid` (`plate` default; `editorial`, `spotlight`, `cover`, `caption`, `framed`, `tile`, `icon`, `featured`) |
| `TopupPackageCards`, the product page `PackagePicker`, the phase 2 `PackagePicker` | `PackageOptions` (`card` default; `amount`, `amount-row`, `tile`, `row`, `chip`) |
| `QuantityField`, `QuantityBlock` | `QuantityField` (`total` default; `each`) |
| `BuyBar`, `StickyPurchaseBar` | `BuyBar` (`pinned` default; `simple`) |
| `About`, `RichContent`, `ProductDescription` | `About` (`plain` default; `rich`, `intro`) |
| `HowTo`, `StepList` | `HowTo` (`numbered` default; `list`, `timeline`) |
| `Faq`, `FaqSection` | `Faq` (`panel` default; `compact`) |
| `SearchResultList`, `SearchResults`, `SearchLoading` | `SearchResultList` (`rich` default; `dense`) |
| `RegionList`, `RegionSummary` | `RegionList` (`tags` default; `summary`) |

CSS class names did not change, so each variant keeps its approved styles.

Data shapes follow the real store API (`backend/src/modules/store/store.service.ts`): `ProductCard` for catalogue cards, and a product's regions → packages for package selection. Types are in `src/components/commerce/types.ts`.

**Artwork ratios (the user's templates):**

| Artwork | Ratio |
| --- | --- |
| Gift cards | 5:7 |
| Game top-ups | 3:4 |
| Categories | 4:5 |
| Package and shortcut source art | 1:1 |
| Home banner | desktop about 1600×600 (the product page banner is 1920×600); a separate mobile image of about 800×800 |

The phase 2 checklist is in `src/app/[locale]/commerce-review/_showcase/manifest.md`.

### 9.1 Category card (approved 2026-12-13: all three variants kept)

The user approved all three category card variants and asked to keep them together, so any of them can be switched on and tested again later. The final choice for the live store is still open.

- **Component:** `src/components/commerce/category-card.tsx`. Use `CategoryGrid` for a list and `CategoryCard` for a single card, and pick the look with `variant`: `"plate"` (the default), `"editorial"` or `"spotlight"`. (The older proposals are kept there as further variants, see COMPONENTS.md.)
- **Styles:** `src/styles/category-card.css`. Import it in the page, after `ds.css`.
- **Variants:**
  - `plate`: a frosted name plate in the artwork's lower corner, with no full-width gradient.
  - `editorial`: the artwork left untouched, a strong title below it, and a lime rule that grows on hover.
  - `spotlight`: a bento layout (the first category large), a short scrim under each title and the count in a lime pill. The bento lead tile stays within about 1% of 4:5.
- **Rules for every variant:**
  - The 4:5 artwork is shown whole.
  - The whole card is one link, with nothing interactive inside it.
  - The caption of the overlaid variants sits inside the artwork box.
  - Hover, keyboard focus and pressed states are included, and motion is off under reduced motion.
- **Testing:** `/storefront-review` shows them (carousels and the category rail). To compare all three, render `CategoryGrid` once per value of `variant` on a gated review page.

```tsx
<CategoryGrid categories={categories} variant="editorial" countLabel={(n) => `${n} منتجات`} />
```

### 9.2 Product image area (approved 2026-12-14)

The shared image area behind the gift and top-up cards.

- **Component:** `src/components/commerce/product-art.tsx` (`ProductArt`). **Styles:** `src/styles/product-art.css`.
- **What it does:** the artwork floats, whole and at its own ratio, over a blurred, rotated copy of itself, which tints the tile in the product's own colours.
- **Hover:** the backdrop turns and grows, and the artwork grows a little.
- **Never:** crop, recolour or overlay the artwork. The backdrop image is decorative (`aria-hidden`), and its file is requested at 128px.

### 9.3 Gift card (approved 2026-12-14)

- **Component:** `src/components/commerce/product-card.tsx`: `ProductCard` with the default variant `floating`, for a product whose `kind` is `GIFT_CARD` (data `CatalogueProduct`).
- **Styles:** `src/styles/cards.css`, which also holds the shared collection grid `.cc` / `.cc__grid` (2, 3, 4 and 5 columns by container width) and the text and badge styles the top-up card reuses.
- **Image:** a 4:5 tile with 16px corners and the `ProductArt` blurred backdrop (blur 10px, opacity 0.5, saturation 1.6).
  - The 5:7 artwork is shown whole at 74% of the tile's width (70% on tiles up to 190px wide).
  - It sits low, so a band at the top holds the badges and they never cover the artwork.
  - It has a contact shadow and a softer cast shadow. On hover it grows by 4%, downward.
- **Text:**
  - Below the tile, with no container: the name (bold, two lines at most) with a small 26px favourite beside it.
  - Then «يبدأ من» and the EGP price on one line, right under the name.
  - The price is not pinned to the bottom, so the gap from the name to the price is the same on every card.
- **Listings show only** the name and the starting price. Countries and denominations belong on the product page.
- **Badges:**
  - The type badge sits top-right: navy glass, a gift icon, «بطاقة هدايا» / "Gift card".
  - One promo badge at most sits top-left: lime for bestseller and discount, royal for new. Lime is used only for promotions.
  - On small tiles that also carry a promo badge, the type badge shows its icon only; screen readers still read its text.
- **States:**
  - hover: the name turns royal;
  - keyboard focus: a royal ring around the tile;
  - pressed: the card scales to 0.97;
  - out of stock or unavailable: the artwork is desaturated and the price is replaced by the status.
  - Motion is off under reduced motion.
- **Structure:** the whole card is one link (a stretched link on the name), and the favourite is a separate button above it.

### 9.4 Top-up card (approved 2026-12-14)

- **Component:** `src/components/commerce/product-card.tsx`: the same `ProductCard` (`floating`) for a product whose `kind` is `TOPUP`.
- **Styles:** `src/styles/topup-card.css`. Import it after `cards.css`, whose text and badge styles it reuses.
- **Same family as the gift card:** the same 4:5 blurred tile, text block, favourite, price and states, so gift cards and top-ups sit in one grid.
- **Image:**
  - The finished top-up artwork is centred, whole at its own ratio, 86% of the tile's width.
  - Smaller tiles use 84%, 82% and 76%, so the badges stay clear of it.
  - It has 10px corners and the same shadows as the gift card.
- **Badges:**
  - The type badge sits top-right: royal, a lightning icon, «شحن مباشر» / "Direct top-up".
  - The promo badge sits top-left, as on the gift card.
  - Both sit in the margin above the artwork, so they don't cover the GameArc logo in its top-left corner.
- **Not used:** a «شحن مباشر بالآيدي» line under the name was tried and removed at the user's request. A later "polish" was also rejected: it moved the favourite to the price row, stacked the price, used smaller badges and lifted the tile on hover.
- **Artwork size:** the user's top-up template (Wuthering Waves) is 1221×1288 (about 0.95:1), but the admin's card picture slot asks for 600×800 (3:4). The card shows either ratio whole. The two still need to be brought into line.

```tsx
<div className="cc">
  <ul className="cc__grid">
    <li><ProductCard product={gift} sizes="(min-width: 1024px) 220px, 45vw" /></li>
    <li><ProductCard product={topup} sizes="(min-width: 1024px) 220px, 45vw" /></li>
  </ul>
</div>
```

### 9.5 Product page options (approved 2026-12-14)

Four components in `src/components/commerce/options.tsx`, styles in `src/styles/options.css`, preview at `/options-review`. They are built only from kit parts; nothing in them restyles the kit.

- **Top-up packages** (`PackageOptions`, default variant `card`):
  - One option card shared with gift card amounts: the kit radio (`.ds-radio`) at the top, one promo badge at most (the catalogue's badge, otherwise the computed best value), the artwork, what you get, then a full-width price band at the bottom.
  - Selected: a royal ring on the royal tint and a royal price band, with no change in size. Every card in a grid is the same height (`grid-auto-rows: 1fr`), so long names wrap without moving any price band.
  - Quantity first (Changa), the unit smaller; the bonus is shown once, as `base + bonus` in a subtle lime pill, from the catalogue's total (`units`) and free part (`bonusUnits`).
  - **Artwork:** a package's own picture first; then the game's currency art (`CurrencyArt`: icon, small, medium, large, picked by the package's place in its group). Memberships, passes and subscriptions (no `units`) never use the currency art: without a picture of their own they show a neutral kit `IconBox` (a calendar for a duration, otherwise a ticket). A grid with no art at all drops the art row.
  - Packages without a numeric quantity show their name (it wraps naturally) and their duration.
  - PUBG Mobile uses the user's gem image (`public/review/currency/gem.webp`) for every UC package.
- **Gift card amounts** (`GiftDenominationCards`, `GiftCardOptions`): the real 5:7 card art whole (never the `$00` / `FLAG` templates), the face value apart from the EGP price; amounts follow the region, and an amount the new region does not sell is cleared with a kit warning `Alert`.
- **Region selector** (`RegionSelect`): the kit `Select` (the kit `SearchableSelect` from 9 regions), real flags (`flags.tsx`), a globe for Global, the currency code, a reason for unavailable regions; a single region is a read-only line. It sits on the kit's tinted surface.
- **Player ID** (`AccountPanel`): the kit `GameIdField`, `TextField` and `Select` on the kit's tinted surface, fields and rules from the product's configuration, the kit `ResponsivePopover` for "where do I find it?", and distinct invalid, not found, unavailable, network error and found states. Never the game password.

Kit extensions made for these (additive; no visual change to existing uses):

- `ds/select.tsx`: `SelectOption.icon`; controlled `value` / `onValueChange`.
- `ds/picker.tsx`: option icons in `SearchableSelect`; controlled `value` / `onValueChange`.
- `ds/player-id.tsx`: an `error` lookup result and state, `helpAction`, `onChange`, and a `required` message; Verify stays enabled on an empty field and then asks for the ID.
- `ds/field.tsx`: `SearchField` `onValueChange` (typing and clearing).
- `ds/tabs.tsx`: `Tabs` `onValueChange`.
- `styles/ds.css`: `.ds-menu__icon`.

### 9.6 Storefront components (approved 2026-12-14)

Preview at `/storefront-review`. Each reuses an existing component where one exists; new parts are in the files named below (styles `src/styles/storefront.css`).

| # | Component | Built from |
| --- | --- | --- |
| 1 | Circular shortcuts | `Shortcut` / `ShortcutRail` (neutral outline); added a kit icon for categories and `ShortcutRailSkeleton` |
| 2 | Section headings | `SectionHeader` (title, subtitle, count, View all as the kit text button, rail arrows) |
| 3 | Carousels | `Rail` / `RailArrows` with the approved gift, top-up and category cards |
| 4 | Banners and hero slider | `HeroCarousel`, `PromoBanner` (now laid out by its own width), `CampaignPair` |
| 5 | Search result items | `ProductRow` (`search`) and `SearchResultList` (`search.tsx`) with the kit `SearchField` and `EmptyState` |
| 6 | Tabs, chips, filters, sorting | `CatalogueBrowser` (`catalogue-browser.tsx`): kit pill `Tabs`, `Chip`, `RemovableChip`, `Select`, `BottomSheet`, `EmptyState` |
| 7 | Product information header | `ProductHeader` (`pdp.tsx`): the approved layout D hero parts (`HeroBackdrop`, chips, title, lead, region note) and kit `Breadcrumbs` |
| 8 | Quantity selector | `QuantityField` (`purchase.tsx`, variant `total`): kit `QuantityStepper` on the tinted surface, price × quantity line |
| 9 | Summary and sticky bar | the approved `OrderSummary` and `BuyBar` (`purchase.tsx`), unchanged |
| 10 | Description, steps, FAQ | `ProductInfo` (`content.tsx`): the approved `About`, `HowTo`, `Faq` under kit `Tabs`, with kit `Collapsible` for long text |

## 10. Responsive behaviour

The store is built phone-first and checked at 390px and 1280px wide. Components lay themselves out by the width they are given (container queries) wherever possible, so the same component works in a page column, a sidebar or a sheet.

- **Product grid** (`.cc` / `.cc__grid`, `cards.css`): 2 columns, then 3 from a 520px container, 4 from 740px and 5 from 940px. Small gift card tiles (≤ 190px, ≤ 150px, ≤ 120px) shrink the artwork and reduce the type badge to its icon.
- **Category grid** (`category-card.css`): the same 2 → 3 → 4 → 5 steps; spotlight becomes a bento from 620px.
- **Rails** (`Rail`): native horizontal scroll with snap and swipe; arrows only on wider screens; they scroll in the reading direction.
- **Banners:** `BannerPicture` switches to the mobile artwork below 640px; `PromoBanner` puts its art beside the text from a 720px container.
- **Product page** (`pdp.css`): two columns (purchase beside the summary) from 1024px; below that the summary is replaced by the pinned `BuyBar` at the bottom (with the safe-area inset) and the page gets extra bottom padding. The header art is 104px beside the title on narrow containers (≤ 620px).
- **Package options:** 2 columns, then 3 from a 440px container and 4 from 620px (`options.css`); the product page amounts follow 440px and 700px steps (`pdp.css`).
- **Catalogue browser:** at ≤ 719px container width the filter chips move into the kit `BottomSheet`.
- **Popovers** become bottom sheets below 640px (`ResponsivePopover`).
- **Touch:** every control has a 44px hit area; hover effects that would stick on touch are limited to devices that can hover (`@media (hover: hover)`); all motion stops under `prefers-reduced-motion`.

## 11. Real and simulated functionality

What the components do by themselves, and what the pages still have to wire to the store API (`backend/src/modules/store`, `docs/AUTH_AND_CHECKOUT_API.md` at the repository root):

| Real in the components | Simulated on review pages, to be wired on real pages |
| --- | --- |
| Rendering of every state from the data given | The catalogue, categories, products and packages (review data files: `*/_data.ts`) |
| Filtering, sorting and tab counts (`applyFilters`, `CatalogueBrowser`) on the products given | Search: review pages filter a local list; the real store should query the API |
| Search highlighting and Arabic/Latin text normalising (`normalizeText`) | Player ID lookup: review pages return canned results after a delay; never contact a real provider from a preview |
| Player ID format checks (digits, length, leading zeros kept) from the product's configuration | Buying: `usePurchase().buy` only shows "Preview only: this page sends no order and takes no payment." The real flow creates the order and sends the customer to Cashly's payment page |
| Package, region and amount selection; quantity (1–10); totals | Favourites: the heart toggles local state only; there is no favourites API yet |
| Money formatting (EGP, Latin digits) and region flags | Order status, gift codes and saved accounts: shown with fake data only; there is no saved-accounts API |

Rules for preview pages: clearly labelled simulated data only, fake order numbers and codes, no real customer data, and nothing that sends an order, payment, email, SMS or provider request.

## 12. Artwork and asset requirements

All product artwork is supplied by the user as finished images. The website shows it whole and never recreates, crops, stretches, recolours, mirrors or overlays it, and never shows the `$00` / `FLAG` template placeholders to customers.

| Asset | Ratio / size | Where it shows |
| --- | --- | --- |
| Gift card art | 5:7 | `ProductCard`, gift card amounts, search rows |
| Top-up card art | 3:4 (the admin's 600×800 slot; the user's template is about 0.95:1, the card shows either whole; still to be brought into line) | `ProductCard`, search rows |
| Category art | 4:5 | `CategoryCard` |
| Shortcut and package art | 1:1 | `Shortcut`, `PackageOptions` |
| Currency art per game (icon, small, medium, large) | 1:1, transparent | `PackageOptions` `card`, when a package has no picture of its own (PUBG Mobile: `public/review/currency/gem.webp`) |
| Home banner | desktop about 1600×600, mobile about 800×800 | `HeroCarousel`, `PromoBanner` |
| Product page banner | 1920×600 | `ProductHeader` backdrop |
| Logo | `public/brand/logo-lockup.png` (never `wordmark.png`) | header, footer |

Art for review pages lives in `public/review/` and is for previews only. Missing art never breaks a layout: cards show `ArtPending`, shortcuts show the initials or an icon, and package grids drop the art row.

## 13. Remaining implementation tasks

- Build the storefront pages from these components (order in HANDOVER.md), with real data from the store API.
- Build the approved header (§6) and a footer as components; they are only drawn on review pages today.
- Wire search, Player ID lookup, checkout (order → Cashly), order status and gift code delivery to the API.
- Decide the live category card variant (plate is the default; editorial and spotlight are approved too).
- Bring the top-up art ratio of the template and the admin slot into line.
- Replace `src/components/store/*` and `src/components/ui/button.tsx` (pre-design-system) on the home and not-found pages, then delete them.
- Favourites and saved game accounts need backend support before they can be real.
- The deferred `ds/card.tsx` primitive stays unused until a need is approved.
