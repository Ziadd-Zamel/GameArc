# GameArc storefront: component inventory

Every component the storefront is built from: its file, its variants, its main props and states, and how to use it. The rules behind them are in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md); the project status is in [HANDOVER.md](HANDOVER.md).

**The code is the source of truth.** Each component file opens with a comment that lists its variants; keep it and this document in step.

Last updated: 2026-12-14 (consolidation: one component per family, appearances as `variant`).

## How to read this

- **Approved** means the user approved that look. It is the component's **default variant**; use it unless a page needs another.
- **Kept** means an alternative look that is part of the design system but not the default. Never delete a kept variant because it is not the default.
- **Locked** means the foundational kit: build on it, never restyle it.
- Every component is client-side, takes data that is **already localised** (one `name`, not `nameAr` / `nameEn`), and never fetches, orders, pays or contacts a provider by itself.
- `force` props exist only so previews can show hover, focus or pressed states without interaction. Real pages never pass them.

## Using components on a page

1. Wrap the page in `DsRoot` (`ds/root`, sets `.ds`, `dir`, `lang` and the portal scope) and, for anything in `commerce/`, `CommerceProvider locale={locale}` (`commerce/i18n`).
2. Import the stylesheets the page uses, in this order: `ds.css`, `ds-kit.css`, `ds-refine.css`, then `commerce.css`, then the family sheets it needs: `product-art.css`, `cards.css`, `topup-card.css`, `category-card.css`, `pdp.css`, `options.css`, `storefront.css`. (`globals.css` is already loaded by the root layout.)
3. Put toasts under one `Toaster` (`ds/toast`) and tooltips under `TooltipProvider` (`ds/float`) when the page uses them.

```tsx
<DsRoot dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
  <CommerceProvider locale={locale}>{/* page */}</CommerceProvider>
</DsRoot>
```

---

## 1. Foundational kit (locked): `src/components/ds/`

Styles: `src/styles/ds.css` (tokens and core), `ds-kit.css` (full kit), `ds-refine.css` (toasts, dialogs, empty states, floating, accordion). Every family, with every variant and state, was shown on `/design-review` (removed; in commit `a64dc65`).

| Family | File | Components | Variants, sizes and states |
| --- | --- | --- | --- |
| Buttons | `button.tsx` | `Button`, `IconButton` | variant `primary` (lime gradient) · `accent` · `secondary` (royal hairline) · `outline` · `ghost` · `text` · `danger` · `danger-subtle`; size `sm` 32 · `md` 40 · `lg` 44; `icon`, `trailing`, `block`, `loading`, `disabled`. Pills; icon buttons are circles. |
| Text fields | `field.tsx` | `TextField`, `EmailField`, `PasswordField`, `NumberField`, `OrderIdField`, `TextareaField`, `ReadOnlyField`, `CopyField`, `SearchField`, `FieldMessage`, `FieldShell` | pill single-line fields (textarea 20px); message tones `help` · `error` · `warning` · `format` · `verified`. `SearchField`: icon at start, lime text-only submit flush at the end, `onValueChange`. |
| Specialised inputs | `phone.tsx`, `numeric.tsx`, `player-id.tsx` | `PhoneField` (+20, Egyptian flag, LTR), `CurrencyField`, `QuantityStepper` (min 1, max 10 by default), `OtpField`, `GameIdField` | `GameIdField` states: `empty` · `entered` · `invalid` · `ready` · `checking` · `found` · `notfound` · `unavailable` · `error`; Verify is a separate pill. |
| Selects and pickers | `select.tsx`, `picker.tsx` | `Select`, `SearchableSelect`, `Combobox`, `Autocomplete`, `normalizeText` | options with `icon`; controlled `value` / `onValueChange`. `SelectOpenPreview` is for review pages. |
| Selection | `choice.tsx` | `Checkbox`, `CheckboxGroup`, `RadioGroup`, `RadioCardGroup`, `Switch` | hover and focus; selection never by colour alone. |
| Tabs | `tabs.tsx` | `Tabs`, `Segmented` | variant `track` · `pills` · `underline`; size `sm` · `md`; overflow arrows (`moreLabels`); `onValueChange`. |
| Badges and chips | `badge.tsx` | `Badge`, `StatusBadge`, `AvailabilityBadge`, `PromoBadge`, `TypeBadge`, `Chip`, `RemovableChip`, `ChipGroup` | tone `neutral` · `info` · `success` · `warning` · `error` · `brand` · `navy`; variant `subtle` · `solid` · `outline`; size `sm` · `md`. Promo `new` · `bestseller` · `popular` · `offer` · `discount`; type `topup` · `giftcard` · `subscription` · `region`. Chips are `aria-pressed` toggles. |
| Alerts | `feedback.tsx` | `Alert` | tone `info` · `success` · `warning` · `error` · `neutral` · `loading`. |
| Toasts | `toast.tsx` | `Toaster`, `useToast` | six tones, at most three, pause on hover and focus. |
| Dialogs and sheets | `dialog.tsx` | `Dialog`, `Drawer`, `BottomSheet`, `Collapsible`, `DialogIcon` | layout `standard` · `start` · `centered` · `structured`; size `sm` · `md` · `lg` · `xl`; tone `info` · `success` · `warning` · `error` · `confirm` · `destructive` · `processing` (confirmations are `alertdialog`). `BottomSheet` footer is `(close) => ReactNode`. `PanelPreview`, `DialogSpecimen` are for review pages. |
| Floating | `float.tsx` | `Tooltip`, `TooltipProvider`, `TruncatedText`, `Popover`, `ResponsivePopover`, `PlayerIdSteps`, `useIsPhone` | navy tooltips, sides `top` · `bottom` · `start` · `end`; popover width `sm` · `md` · `lg`; `ResponsivePopover` becomes the bottom sheet below 640px. |
| Accordion | `accordion.tsx` | `Accordion` | variant `signature` (rounded tiles, plus → lime minus) · `compact` · `grouped` · `rich` · `summary`; `defaultOpen`, `headingLevel`. |
| Navigation | `nav.tsx` | `Breadcrumbs`, `Pagination`, `PrevNext`, `StepIndicator`, `Stepper`, `HorizontalNav`, `VerticalNav`, `DropdownMenu`, `MenuButton`, `OverflowMenu`, `ContextMenu` | breadcrumbs collapse the middle (`moreLabel`). |
| Status and loading | `status.tsx`, `illustrations.tsx` | `Spinner`, `InlineLoading`, `ProgressBar`, `Loading`, `SkeletonText`, `SkeletonImage`, `SkeletonCard`, `SkeletonList`, `EmptyState`, `Illustration` | `EmptyState` size `compact` · `standard` · `page`, kind `empty` · `problem`; 16 illustrations: `cart` `favorites` `orders` `players` `search` `filters` `notifications` `products` `giftcards` `list` `unavailable` `connection` `error` `maintenance` `restricted` `player-id`. |
| Display | `display.tsx` | `IconBox`, `Avatar`, `AvatarGroup`, `PresenceLabel`, `Divider`, `SectionHeading`, `List`, `KeyValue`, `Table`, `CopyValue`, `Price`, `Countdown`, `Count`, `NotifyButton`, `RangeSlider`, `Timeline` | `IconBox` tone `royal` · `lime` · `teal` · `neutral` · `warning` · `error` · `navy`, size `sm`–`xl`, `round`. |
| Root | `root.tsx` | `DsRoot`, `DsPortalScope`, `Ltr`, `useDsDir` | `Ltr` isolates Latin text, IDs and codes. |
| Card primitive | `card.tsx` | `Card`, `LinkCard`, `SelectableCard`, … | **Deferred, not approved.** Not used by any page. |

Two kit components overlap with commerce ones, by design: the kit `Price` (generic) and the kit `SectionHeading`. Storefront pages use the commerce `Price` (`commerce/price.tsx`, built on `Amount`) and the commerce `SectionHeader` (`commerce/section.tsx`), which follow the store's money and rail rules. The kit versions stay locked as they are.

---

## 2. Commerce layer: `src/components/commerce/`

Shared foundations: `types.ts` (data shapes that mirror the store API), `i18n.tsx` (`CommerceProvider`, `useCommerce`, `formatNumber`, interface words), `copy.ts` (storefront interface words), `art.tsx` (`ArtFrame`, `ArtPending`, `FavoriteToggle`), `product-art.tsx` (`ProductArt`), `flags.tsx` (`RegionMark`), `price.tsx`, `meta.tsx`.

### 2.1 ProductCard (`product-card.tsx`)

A gift card or game top-up in a grid. **One component for both kinds**: the product's `kind` picks the type badge and the ratio.

| Variant | Status | Look | Styles |
| --- | --- | --- | --- |
| `floating` | **Approved, default** (DESIGN_SYSTEM §9.2–9.4) | artwork floating whole in a 4:5 tile tinted by a blurred copy of itself; type badge top-right, one promo top-left; name, small favourite, «يبدأ من» + EGP price beneath, no container | `cards.css`, `topup-card.css`, `product-art.css` |
| `footer`, `inset`, `minimal` | Kept (gift cards) | art over an information footer; art in a quiet frame with the face value first; the art is the card | `commerce.css` (`.cm-pcard`) |
| `clean`, `cta`, `panel` | Kept (top-ups) | the art is the card; a visible "Top up" button; a fused navy panel | `commerce.css` |
| `featured` | Kept (any) | large art beside a description, regions and a primary action (`description`, `cta`) | `commerce.css` (`.cm-feat`) |
| `mini` | Kept (any) | small art and name, for "recently viewed" | `commerce.css` (`.cm-recent`) |

- **Props:** `product: CatalogueProduct`, `sizes` (required, for image loading), `variant`, `favorite`, `availability` (`"out"` · `"unavailable"`), `priority`, `headingLevel`, `description`, `cta`, `force`.
- **States:** hover (title turns royal, tile grows slightly), focus (royal ring), pressed (0.97), discount (only when `compareAtPrice` is really higher), new / bestseller promo, out of stock, unavailable (price replaced by the status, art desaturated), missing art (`ArtPending`).
- A gift-only variant on a top-up (or the reverse) falls back to `floating`.
- `ProductCardSkeleton` gives the footprint of a `.cm-pcard` variant while loading.

```tsx
<div className="cc">
  <ul className="cc__grid">
    {products.map((p) => (
      <li key={p.id}><ProductCard product={p} sizes="(min-width: 1024px) 220px, 45vw" /></li>
    ))}
  </ul>
</div>
```

### 2.2 ProductRow (`product-row.tsx`)

A product as one list item, for search, menus, sidebars and favourites.

| Variant | Status | Look |
| --- | --- | --- |
| `search` | **Approved, default** | the art whole at its ratio, the name with the matched part marked, type and region summary, starting price, chevron (`storefront.css`, `.sf-sr`) |
| `dense` | Kept | name, category and price in a tight row (`.cm-srow`) |
| `compact`, `horizontal`, `recommended`, `wishlist` | Kept | thumbnail rows: name and price; + type, regions and favourite; + category kicker; + remove button (`.cm-vcard`) |

Props: `product`, `variant`, `query` (marks the match, via `Highlight`), `favorite` (horizontal), `onRemove` (wishlist), `force`. `search` and `dense` render an `<li>`; put them in a `<ul>`.

### 2.3 CategoryCard, CategoryGrid, CategoryRow (`category-card.tsx`)

| Variant | Status | Look | Styles |
| --- | --- | --- | --- |
| `plate` | **Approved, default** | frosted name plate on the artwork's lower corner | `category-card.css` (`.gn`) |
| `editorial` | **Approved** | artwork untouched, strong title beneath, lime rule grows on hover | `category-card.css` |
| `spotlight` | **Approved** | bento layout (`lead` tile large), short scrim under titles, lime count pill | `category-card.css` |
| `cover`, `caption`, `framed` | Kept | title on a navy scrim; title beneath; art inset in a light tile with a cue | `commerce.css` (`.cm-ccard`) |
| `tile` | Kept | square thumbnail with a one-line title (dense grids, phone rails) | `commerce.css` |
| `icon` | Kept | an icon instead of art (`icon`), for categories without artwork | `commerce.css` |
| `featured` | Kept | art beside the description, count and an action (`cta`) | `commerce.css` |

- Props: `category: CatalogueCategory`, `variant`, `sizes`, `showCount` / `countLabel`, `lead`, `priority`, `icon`, `cta`, `force`.
- `CategoryGrid` lays out `plate` / `editorial` / `spotlight` lists (spotlight as a bento). `CategoryRow` is the navigation row for menus and sheets (`showCount`, `current`).
- Categories never show a price or a favourite; the whole card is one link.

### 2.4 Shortcut (`shortcut.tsx`)

Circular game and category shortcuts: `Shortcut`, `ShortcutRail`, `ShortcutGrid`, `ShortcutRailSkeleton`.

- **Approved:** treatment `outline` (neutral outline, the default); size `80` (default) · `64` · `96` · `112`. Kept: treatments `clean`, `accent`.
- Square (1:1) art in a circle, the name under it on up to two lines; without art, `item.icon` (kit icons for categories) or the initials. States: hover, focus, pressed (0.95), `selected` (royal ring and check, for filters).

### 2.5 Sections and rails (`section.tsx`)

- `SectionHeader`: title, subtitle, count, "View all" as the kit text button, and rail arrows. **Approved.**
- `Rail` + `RailArrows` + `useRail`: native scroll with snap, swipe on touch, arrows on wider screens, disabled at the ends; scrolls in the reading direction. **Approved.**
- `CollectionGrid` (kind `gift` · `topup` · `category` · `package` · `compact`) and `RailSection` (header + rail in one). Kept.

### 2.6 Banners (`banner.tsx`)

| Component | Status | Use |
| --- | --- | --- |
| `HeroCarousel` | **Approved** | home hero slider: no autoplay, swipe, arrows and dots; slides are links |
| `PromoBanner` | **Approved** | artwork beside a navy text panel (kicker, title, text, lime action); lays out by its own width (container `promo`, side by side from 720px) |
| `CampaignPair` | **Approved** | two campaigns side by side |
| `HeroBanner`, `CompactPromo`, `CategoryBanner`, `PromoTile`, `AnnouncementStrip`, `CountdownPanel` | Kept | single hero; promo strip in a list; category band; promo grid tile; the announcement bar; a campaign with a real end time |

`BannerPicture` is art-directed: `art.desktop` and `art.mobile` (used below 640px). A banner never puts text on top of the artwork.

### 2.7 Search (`search.tsx`)

- `SearchResultList`: variant `rich` (**approved, default**: live count line + `ProductRow search`) or `dense` (summary + `ProductRow dense`). Props: `products`, `query`, `loading` (rows with the final footprint), `summary`, `loadingLabel`, `rows`. No results → kit `EmptyState` (compact, search icon) with what to try.
- Suggestion panel parts (kept): `SuggestionPanel`, `SuggestionItem`, `CategoryResult`, `RecentSearch`, `PopularSearch`.
- `FilterBar` (kept): a presentational filter/sort toolbar. The working toolbar is part of `CatalogueBrowser`.
- Search input: the kit `SearchField`. Use the kit's `normalizeText` for Arabic/Latin matching on the client.

### 2.8 CatalogueBrowser (`catalogue-browser.tsx`)

Category tabs, filters, sorting and the product grid. **Approved.**

- Kit pill `Tabs` with counts for categories; type chips (top-up / gift card, with counts) and region chips (with flags); kit `Select` for sorting (featured, price low → high, high → low, name); active filters as `RemovableChip`s with "clear all"; the grid uses `renderCard` (normally `ProductCard`).
- Narrow containers (≤ 719px, container `sfb`): the chips move into the kit `BottomSheet` behind one "Filters" button with an active-filter `Count`; the sheet's button shows "Show N products".
- No results: kit `EmptyState` ("filters" illustration) whose action clears the filters only.
- Filtering is real (`applyFilters(products, filters)`), on the products it is given. Props: `products`, `categories`, `renderCard`, `initial`.

### 2.9 Product page (`pdp.tsx`)

- `ProductHeader`: **approved**. Layout D's hero as one component: banner backdrop (`HeroBackdrop`) or a plain light header, the artwork whole, `Breadcrumbs`, the name, fact chips (type, region summary, category link), the lead and the region note. Props: `kind`, `name`, `art`, `banner`, `crumbs`, `crumbsLabel`, `crumbsMore`, `category`, `regions`, `lead`, `note`. Phones (≤ 620px container): 104px art beside the title.
- `PurchaseFlow`: the three steps (Player ID → package → quantity), variant `plain` · `rail` · `cards`, `tiles` `row` · `stack`, `columns`.
- `usePurchase(product)`: the page's purchase state (`pkg`, `qty`, `total`, `notice`, `choose`, `setQty`, `buy`). `buy` only shows a preview notice today; the real page replaces it with the checkout call.
- `StoreHeader` (the user's own header design), `Banner`, `HeroBackdrop`, `ProductChips`, `usePdpText`, types `PdpProduct`, `PdpGroup`.
- Layout D is the approved product page. Its page markup, and layouts A–C, are in commit `a64dc65` (`src/app/[locale]/product-review/review.tsx`); their styles are in `pdp.css`.

### 2.10 Product options (`options.tsx`): approved 2026-12-14

- `PackageOptions`: the one package chooser.

  | Variant | Status | Look |
  | --- | --- | --- |
  | `card` | **Approved, default** | option cards: kit radio, one badge, the package's picture or the game's currency art (`currencyArt`), quantity and unit (or the name and duration for memberships), the bonus once, a full-width price band. Equal heights, so long names wrap without moving the price (`options.css`) |
  | `amount`, `amount-row` | **Approved** (product page layout D) | the amount alone, or beside its picture, with the price under it; group switch when there are several groups (`pdp.css`) |
  | `tile`, `row`, `chip` | Kept | tiles with small art; one per row; dense chips (`commerce.css`) |

  Props: `label`, `packages` or `groups` (`{ id, title?, options }`), `value` / `defaultValue` / `onValueChange`, `loading`, `currencyArt`, `columns`, `wide`, `force`. States: selected (royal ring and tint, no size change), hover, focus, pressed, out of stock, unavailable, loading. `PackageOptionsSkeleton` for `tile` / `row` / `chip`.
- `GiftDenominationCards` and `GiftCardOptions`: gift card amounts on the same option card, the real 5:7 art and the face value apart from the EGP price; amounts follow the region, and an amount the new region doesn't sell is cleared with a warning.
- `RegionSelect`: the kit `Select` (kit `SearchableSelect` from 9 regions), real flags, a globe for Global, the currency code and a reason for unavailable regions; one region is a read-only line.
- `AccountPanel`: the kit `GameIdField`, `TextField` and `Select` on the tinted surface, fields and rules from the product's configuration, the "where do I find it?" guide, states invalid, not found, unavailable, network error and found. **Never asks for a game password.**
- Internal: `package-layouts.tsx` holds the layouts behind `PackageOptions`. Never use it directly.

### 2.11 Purchase (`purchase.tsx`)

- `QuantityField`: **approved**. Variant `total` (default: the kit stepper on the tinted surface, "price each × n = total"; disabled with a reason until a package is chosen) or `each` (kept: stepper with the unit price). Max 10 (the backend's limit).
- `OrderSummary`: **approved** (layout D): product, package, unit price, quantity, total, the lime buy button, the preview notice and the payment methods line.
- `BuyBar`: variant `pinned` (**approved, default**: fixed to the bottom below 1024px, with the choice, the total and the buy button; `always` for every width) or `simple` (kept: `pkgName`, `total`, `cta`, `disabled`, `inline`).
- Checkout parts (kept, for the order review / checkout page): `SelectedPackage`, `PurchaseSummary`, `TotalsBlock`, `PurchaseAction`, `CheckoutSummary`.

### 2.12 Product content (`content.tsx`)

- `ProductInfo`: **approved**. About, how-to and FAQ under the kit `Tabs` (`layout="tabs"`, default) or as stacked sections (`stacked`); a long description folds at its first paragraph behind the kit `Collapsible` ("Read more"); parts with no content are left out.
- `About`: variant `plain` (**approved**) · `rich` (paragraphs and "•" lists) · `intro` (the short line under a product name).
- `HowTo`: variant `numbered` (**approved**) · `list` · `timeline` (`title`).
- `Faq`: variant `panel` (**approved**: kit accordion, first answer open) · `compact` (titled, all closed; `title`, `headingLevel`).
- `ProductInfoSummary`, `GameInfo`: key facts (kept).
- All content is plain text from the catalogue: no HTML is injected.

### 2.13 Money, regions and product facts (`price.tsx`, `meta.tsx`, `flags.tsx`)

- `Amount` (EGP with Latin digits: "55 ج.م" / "EGP 55", isolated), `Price` (`from`, `was`, `discount`, `stack`, sizes `xs`–`xl`), `FaceValue` (a gift card's own currency), `PriceRange`, `PriceLoading`, `PriceUnavailable`, `DiscountTag`, `discountPct`, `SummaryList` / `SummaryRow`.
- `RegionList`: variant `tags` (region tags, then "+n") or `summary` (one line: "Global", the one region's name with its flag, or "3 regions"). `RegionTag`, `RegionMark` (real flags; a globe for Global).
- `KindTag`, `PlatformTag`, `AvailabilityTag`, `DeliveryLine`, `BonusLine`, `CompatibilityNote`, `RequirementLine` (kept).

### 2.14 Account, orders, payment and trust (kept proposals)

These are phase 2 proposals that no approved component replaces yet. They are kept for the account, order and checkout pages.

- `account.tsx`: `SavedAccountCard`, `SavedAccountRow`, `AccountSelector`, `AccountSummary`, `GameAccountInfo`, `IdValue`. **The backend has no saved accounts.**
- `order.tsx`: `OrderCard`, `OrderRow`, `OrderProgress`, `OrderInfo`, `OrderStatusTag` (the backend's statuses), `GiftCode`, `DeliveryInfo`, `PaymentStatus`.
- `payment.tsx`: `PaymentSelector`, `PaymentRow`, `PaymentStrip`, `CompactPaymentOptions`, `PaymentInstructions`, `PaymentAmount`, `PaymentMark`. **Cashly picks the method on its own page**, so a selector is presentational; there are no official payment logos.
- `info.tsx`: `BenefitCollection`, `BenefitItem`, `InfoBlock`, `PurchaseNotice`. Never with invented claims.

---

## 3. Legacy (outside the design system)

`src/components/store/*` (`GameTile`, `PackagePicker`, `OrderSummary`, …) and `src/components/ui/button.tsx` come from the first storefront foundation, before the design system was reset. The placeholder home page (`src/app/[locale]/page.tsx`) and `not-found.tsx` still use them. **Do not use them in new work.** Replace them with the components above when those pages are built, then delete them.
