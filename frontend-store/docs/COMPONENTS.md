# GameArc storefront: component inventory

Every component the storefront is built from: its file, its looks and how to use it. The rules behind them are in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md); status is in [HANDOVER.md](HANDOVER.md).

**The code is the source of truth.** Each feature file opens with a comment describing its parts and variants; keep it and this document in step.

Last updated 2026-12-15.

## How to use them

- Styling is Tailwind only, with the tokens from `src/styles/globals.css`. No component imports a stylesheet.
- The root layout (`src/app/[locale]/layout.tsx`) already sets `lang`, `dir`, the fonts, the Radix `DirectionProvider`, next-intl and the query provider. Pages need no extra wrapper. Add one `Toaster` (`ui/sonner`) and `TooltipProvider` (`ui/tooltip`) where a page uses them.
- Feature components are client components. They take data that is **already localised** (one `name`, not `nameAr` / `nameEn`) in the shapes of `src/components/features/types.ts`, and never fetch, order, pay or contact a provider themselves. Interface words come from the `Store` messages.
- `force` props exist only to show hover, focus or pressed states without interaction. Real pages never pass them.

---

## 1. UI kit: `src/components/ui/`

Restyled shadcn/ui (`components.json`, style `radix-nova`, RTL on). Basic, general pieces only; nothing store-specific.

| Family              | Files                                                                                                                                                               | Main exports                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Buttons             | `button.tsx`, `button-group.tsx`                                                                                                                                    | `Button` (`buttonVariants`), `NotifyButton`, `ButtonGroup`                                                                                                    |
| Inputs              | `input.tsx`, `input-group.tsx`, `textarea.tsx`, `input-otp.tsx`, `label.tsx`, `field.tsx`                                                                           | `Input` (and the shared `fieldShape` / `fieldStates` classes), `InputGroup*`, `Textarea`, `InputOTP*`, `Label`, `Field*` (label, description, error, groups)  |
| Selects and pickers | `select.tsx`, `combobox.tsx`, `command.tsx`                                                                                                                         | `Select*`, `Combobox`, `SearchableSelect`, `Highlight`, `Command*`                                                                                            |
| Selection           | `checkbox.tsx`, `radio-group.tsx`, `switch.tsx`, `toggle-group.tsx`, `slider.tsx`                                                                                   | `Checkbox` (`variant="soft"` in filter lists), `RadioGroup*`, `Switch`, `ToggleGroup*`, `Slider`                                                              |
| Tabs                | `tabs.tsx`                                                                                                                                                          | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`                                                                                                              |
| Badges and chips    | `badge.tsx`, `chip.tsx`                                                                                                                                             | `Badge`, `Count`, `Chip`, `ChipGroup`, `RemovableChip`                                                                                                        |
| Feedback            | `alert.tsx`, `sonner.tsx`, `empty.tsx`, `illustration.tsx`                                                                                                          | `Alert`, `Toaster` / `toast`, `Empty*`, `Illustration`                                                                                                        |
| Overlays            | `dialog.tsx`, `sheet.tsx`, `popover.tsx`, `responsive-popover.tsx`, `tooltip.tsx`                                                                                   | `Dialog*` (with `DialogIcon`, `DialogMedia`), `Sheet*`, `Popover*`, `ResponsivePopover` (a bottom sheet on phones), `useIsPhone`, `Tooltip*`, `TruncatedText` |
| Menus               | `dropdown-menu.tsx`, `context-menu.tsx`                                                                                                                             | `DropdownMenu*`, `ContextMenu*`                                                                                                                               |
| Accordion           | `accordion.tsx`                                                                                                                                                     | `Accordion*`                                                                                                                                                  |
| Navigation          | `breadcrumb.tsx`, `pagination.tsx`, `nav.tsx`, `steps.tsx`                                                                                                          | `Breadcrumb*`, `Pagination*` (`PaginationSummary`, `pageList`), `Nav`, `NavLink`, `PrevNext`, `StepIndicator`, `Stepper`, `Timeline`                          |
| Loading             | `spinner.tsx`, `skeleton.tsx`, `progress.tsx`                                                                                                                       | `Spinner`, `InlineLoading`, `Skeleton`, `SkeletonText`, `SkeletonCard`, `SkeletonList`, `Loading`, `Progress`                                                 |
| Display             | `card.tsx`, `item.tsx`, `avatar.tsx`, `icon-box.tsx`, `key-value.tsx`, `table.tsx`, `separator.tsx`, `section-heading.tsx`, `price.tsx`, `countdown.tsx`, `ltr.tsx` | `Card*`, `Item*`, `Avatar*`, `IconBox`, `KeyValue`, `Table*`, `Separator`, `SectionHeading`, `Price` / `formatEgp` (generic), `Countdown`, `Ltr`              |

Store pages use the catalogue `Price` (`features/catalogue/price.tsx`) for money; the kit `Price` stays generic.

---

## 2. Store components: `src/components/features/`

### 2.1 Catalogue (`catalogue/`)

| File                | Exports                                                                                                                                                  | Notes                                                                                                                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `product-card.tsx`  | `ProductCard`, `ProductCardSkeleton`, `productRatio`                                                                                                     | The one card for gift cards and top-ups (one look, DESIGN_SYSTEM §8). Props: `product: CatalogueProduct`, `sizes` (required), `availability` (`"out"` · `"unavailable"`), `priority`, `force`.    |
| `game-card.tsx`     | `GameCard`, `GamePrice`, `Reflection`                                                                                                                    | The hot deals' card on Gift games (elsewhere games use `ProductCard`): wide artwork, the cover over its edge, and the artwork's blurred reflection with name, prices and discount                 |
| `kind-badge.tsx`    | `KindBadge`                                                                                                                                              | The one badge for what a product is (gift card, direct or login top-up, Steam gift): on the card, and beside the picture on the product page (phones).                                            |
| `category-card.tsx` | `CategoryCard`, `CATEGORY_CARD_VARIANTS`                                                                                                                 | `variant` `editorial` (default) · `framed`. Props: `category: CatalogueCategory`, `sizes`, `showCount` / `countLabel`, `priority`, `force`.                                                       |
| `product-art.tsx`   | `ProductArt`, `ArtFrame`, `ArtPending`, `FavoriteToggle`                                                                                                 | The blurred-backdrop image area (`look` `area` · `gift` · `topup`); finished art in a fixed-ratio frame; the stand-in for undelivered art; the favourite button (`plain` · `on-art` · `on-dark`). |
| `price.tsx`         | `Price`, `Amount`, `OldPrice` (crossed out), `DiscountTag`, `FaceValue`, `PriceRange`, `PriceLoading`, `PriceUnavailable`, `discountPct`, `formatNumber` | EGP with Latin digits; `from`; the previous price only when really higher; sizes `xs`–`xl`.                                                                                                       |
| `region.tsx`        | `RegionMark`, `RegionTag`, `RegionList`, `KindTag`, `PlatformTag`                                                                                        | Real flags (a globe for Global, never a made-up flag); `RegionList` `tags` · `summary`.                                                                                                           |

A grid of cards:

```tsx
<ul className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
  {products.map((p) => (
    <li key={p.id}>
      <ProductCard product={p} sizes="(min-width: 1024px) 220px, 45vw" />
    </li>
  ))}
</ul>
```

### 2.2 Product page (`product/`)

| File                      | Exports                                                                                                                              | Notes                                                                                                                                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `product-header.tsx`      | `ProductHeader`, `HeroBackdrop`, `ProductChips`, `Banner`                                                                            | Layout D's top: banner backdrop (or plain), art, breadcrumbs, name, chips, lead, region note.                                                                                                       |
| `package-options.tsx`     | `PackageOptions` and its parts (`OptionCard`, `OptionGrid`, `PriceBand`, `OptionBadge`, `AmountPackages`, `ListPackages`, skeletons) | `variant` `card` (default) · `amount` · `amount-row` · `tile` · `row` · `chip`. `packages` or `groups`, `value` / `onValueChange`, `currencyArt`, `loading`.                                        |
| `edition-options.tsx`     | `EditionOptions`                                                                                                                     | A Steam game’s editions: full-width rows on the game’s blurred art. `options`, `value` / `onValueChange`, `cover`, `wide`.                                                                          |
| `game-specs.tsx`          | `GameSpecs`                                                                                                                          | "Does your PC run it?": minimum and recommended side by side. `info`, `art`.                                                                                                                        |
| `steam-country-field.tsx` | `SteamCountryField`                                                                                                                  | The country of the Steam account a game goes to: a searchable list in three groups, each country with its flag (`public/flags`) and the price. `countries`, `price`, `value` / `onChange`, `error`. |
| `steam-invite-field.tsx`  | `SteamInviteField`                                                                                                                   | A Steam quick invite link with where to find it; takes the link out of a pasted message. Game page, and an order waiting for a new link.                                                            |
| `game-id-input.tsx`       | `GameIdField`, `toAsciiDigits`                                                                                                       | Player ID with a separate Verify pill; config per game; states `empty` · `entered` · `invalid` · `ready` · `checking` · `found` · `notfound` · `unavailable` · `error`. Never a password.           |
| `content.tsx`             | `ProductInfo`, `About`, `HowTo`, `Faq`, `ProductInfoSummary`, `GameInfo`                                                             | Plain text only, never injected HTML. `About` `plain` · `rich` · `intro`; `HowTo` `numbered` · `list` · `timeline`; `Faq` `panel` · `compact`; `ProductInfo` tabs or stacked.                       |

### 2.3 Layout, search, auth, order

| File                          | Exports                                     | Notes                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layout/store-header.tsx`     | `StoreHeader`                               | Search-rail header, no section links. Phones: logo, AR/EN switch and account over a translucent search rail; sticky at `-top-14`, so the logo row scrolls off and the rail stays pinned (gaining the logo mark). Desktop: one sticky bar (76 → 64px): logo, translucent search with live results and a "/" shortcut, language, Track order, account. |
| `layout/store-footer.tsx`     | `StoreFooter`, `FooterSettings`             | Logo, one line about the store, contacts; link groups (fold on phones, columns from lg); social; copyright and language. Shows only what `/settings/public` sets.                                                                                                                                                                                    |
| `layout/store-bottom-bar.tsx` | `StoreBottomBar`                            | Phones only: floating navy bar with Home, Store, Orders, Support (WhatsApp, only when set) and Account. Hidden on product pages (buy bar) and from lg.                                                                                                                                                                                               |
| `payment/payment-logos.tsx`   | `PaymentLogos`                              | The official Vodafone Cash, InstaPay and Orange Cash logos (`public/payments/`, each on its own white tile, shown whole): the footer bar and the home page.                                                                                                                                                                                          |
| `payment/payment-choice.tsx`  | `PaymentChoice`, `pickMethod`               | How to pay (e-wallets and InstaPay, or a bank card), shown at checkout and on an unpaid order only when the API lists a card or more than one way.                                                                                                                                                                                                   |
| `search/search-input.tsx`     | `SearchInput`                               | Search pill: icon, clear, spinner, optional lime submit; `onValueChange` reports typing and clearing.                                                                                                                                                                                                                                                |
| `search/search-results.tsx`   | `SearchResults`                             | Live results from `useProductSearch`: art whole, name, type, starting price; loading and error states; before typing and when nothing is found, six products to pick from (`useSuggested`); "see all" link.                                                                                                                                          |
| `search/search-sheet.tsx`     | `SearchSheet`                               | Phones: the full-screen search opened from the header rail (Back, field, type shortcuts or live results).                                                                                                                                                                                                                                            |
| `auth/phone-input.tsx`        | `PhoneInput`, `EgyptFlag`, `normalizePhone` | +20, Egyptian flag, LTR.                                                                                                                                                                                                                                                                                                                             |
| `auth/password-input.tsx`     | `PasswordInput`                             | Show/hide toggle, LTR.                                                                                                                                                                                                                                                                                                                               |
| `order/copy-code.tsx`         | `CopyCode`                                  | A gift card code in a box that copies it when pressed.                                                                                                                                                                                                                                                                                               |
| `reviews/stars.tsx`           | `Stars`, `StarPicker`                       | Stars shown (halves too) and stars to choose (a radio group, 1 to 5).                                                                                                                                                                                                                                                                                |

### 2.4 Shapes (`types.ts`)

`Region`, `Artwork`, `CatalogueProduct`, `CatalogueCategory`, `PackageOption`: localised shapes that pages build from the API types in `src/types/store.d.ts`.

---

## 3. Approved but not ported yet

These were approved in the design phase and exist only in commit `a64dc65` (`frontend-store/src/components/commerce/…`, with their old CSS sheets in `src/styles/`). Port each into `features/` in Tailwind, matching the approved look, when the page that needs it is built.

| Part (old file)                                                                                                                                          | Needed for                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `HeroCarousel`, `PromoBanner`, `CampaignPair`, `BannerPicture` (`banner.tsx`)                                                                            | home                                             |
| `SectionHeader`, `Rail`, `RailArrows`, `useRail` (`section.tsx`)                                                                                         | home, categories                                 |
| `Shortcut`, `ShortcutRail` (`shortcut.tsx`, neutral outline)                                                                                             | home                                             |
| `CatalogueBrowser`, `applyFilters` (`catalogue-browser.tsx`)                                                                                             | categories, shop                                 |
| `SearchResultList`, suggestion panel parts (`search.tsx`)                                                                                                | search (without `ProductRow`, which was removed) |
| `PurchaseFlow`, `usePurchase` (`pdp.tsx`); `QuantityField`, `OrderSummary`, `BuyBar`, `CheckoutSummary` (`purchase.tsx`); `AccountPanel` (`options.tsx`) | product page, checkout                           |
| `OrderCard`, `OrderRow`, `OrderProgress`, `OrderInfo`, `OrderStatusTag`, `GiftCode`, `DeliveryInfo`, `PaymentStatus` (`order.tsx`, `payment.tsx`)        | order status, account                            |

The product page layout D markup is in `a64dc65:frontend-store/src/app/[locale]/product-review/review.tsx`.
