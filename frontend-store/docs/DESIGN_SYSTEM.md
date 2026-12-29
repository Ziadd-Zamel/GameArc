# GameArc storefront design system

The permanent record of the approved storefront design. **The code is the source of truth**: this document says what is approved, where it lives and which rules new work must follow. When the code and this document disagree, the code wins and this document must be corrected.

Every component is listed in [COMPONENTS.md](COMPONENTS.md); status and build order are in [HANDOVER.md](HANDOVER.md).

Last updated 2026-12-15.

## 1. Where things live

| Layer                                                                        | Status                                 | Where                                                                                                 |
| ---------------------------------------------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Tokens (colours, radii, shadows, type scale, motion), keyframes, base styles | Approved                               | `src/styles/globals.css` (`@theme inline`, `:root`, `.dark`)                                          |
| Fonts                                                                        | Approved                               | `src/lib/fonts/index.ts`: Noto Kufi Arabic (body, `--font-body`), Changa (headings, `--font-display`) |
| UI kit: restyled shadcn/ui                                                   | Approved                               | `src/components/ui/`                                                                                  |
| Store components (catalogue, product, header, inputs)                        | Approved, ported from the design phase | `src/components/features/`                                                                            |
| Store components not ported yet                                              | Approved, waiting to be ported         | commit `a64dc65` (COMPONENTS.md §3)                                                                   |

The brand source is the claude.ai Design System artifact "GameArc" (rules and tokens). The approved design-phase pages, their simulated data and artwork are in commit `a64dc65`: read them with `git show a64dc65:frontend-store/<path>`. They used hand-written CSS sheets that no longer exist; when porting, match the look in Tailwind.

## 2. Brand

- **Logo:** the official icon + wordmark lockup, `public/brand/logo-lockup.png` (navy controller and "GAME", lime "ARC"). Never use `public/brand/wordmark.png` (recoloured, unofficial). Never mirror the logo.
- **Colours** (Tailwind names): `navy` `#0B1F3D`, `deep-blue` `#0A2D5B`, `royal` `#2E6FD6`, `lime` `#B6E63E`, `teal` `#00A88E`, `deep-teal` `#072A2F`, `off-white` `#F8FAFC`.
- **Fonts:** `font-sans` (Noto Kufi Arabic) for text, `font-heading` (Changa) for headings and big numbers. Both draw Arabic and Latin, so the scripts share one baseline.
- **Themes:** light is the main theme. `.dark` holds the dark theme (the admin dashboard's colours).

## 3. Colour roles (rules, not suggestions)

- **Lime** (`bg-cta`, `text-on-cta`): primary actions and promotions only.
- **Royal** (`accent-*`, `focus-ring`, `fg-link`): selection, focus, secondary actions and links. Focus is a royal ring; fields get a 2px royal border with no glow.
- **Navy** (`fg-strong`, `solid`, `header`, `tooltip`): text and dark surfaces. Never a primary button colour in the light theme.
- **Status:** `success-*`, `warning-*`, `danger-*` (each with `-text` and `-subtle`).
- **Text contrast:** at least 4.5:1 except disabled controls. Muted text is `text-fg-muted`.

Use the semantic tokens (`bg-page`, `bg-surface`, `bg-field`, `bg-field-panel`, `text-fg-body`, `border-line-subtle`…) rather than raw brand colours or hex values.

## 4. Geometry and type

- **Pills** (`rounded-full`): buttons, single-line inputs, search, chips, badges, tabs, segmented controls; icon buttons are circles.
- **Radii:** `rounded-xs` 4 checkbox · `sm` 8 · `md` 12 · `lg` 16 cards, popovers, toasts · `xl` 24 dialogs, sheets, hero.
- **Fields:** white (`bg-field`) on the tinted panel (`bg-field-panel`, `#eef2f8`). The fill never changes on hover, focus or error. No floating labels.
- **Heights:** buttons and inputs 32 / 40 / 44. Touch targets at least 44px (an invisible hit area where the control is smaller).
- **Shadows:** `shadow-xs` resting card · `sm` hovered card, sticky bar · `md` popover, menu, toast · `lg` dialog, sheet.
- **Type scale** (`text-…`): `display-xl`, `display-lg`, `h1` 34, `h2` 26, `h3` 20, `h4` 17, `body-lg` 17, `body` 15, `body-sm` 13, `caption` 12, `label` 14, `overline` 12, `price-lg` 28, `price` 17, `button` 15.
- **Motion:** short (120–260ms); everything honours `prefers-reduced-motion` (`motion-safe:` / `motion-reduce:`). Endless motion (the walls, the typed search) starts about 6s after the page, so it never competes with loading.
- **Loading on phones:** what the first screen does not show waits. `render-later` on sections far down a page, `max-sm:after-load` on cards further along or down, `loading:` for a single picture (all in `globals.css`; the `loading` class is set in `app/[locale]/layout.tsx`). Never on anything the first screen shows, except a backdrop picture.
- **Interaction states:** the `is-hover`, `is-pressed`, `is-focus` variants (in `globals.css`) match the real state or a forced `data-force` value; real pages never set `data-force`.

## 5. Kit behaviour (approved)

- **Buttons:** pills, circular icon buttons, lime primary with navy text, royal hairline secondary.
- **Inputs:** see §4. Phone: one LTR field with the Egyptian flag and a fixed +20, no country dropdown. Player ID: Verify is a separate pill outside the field, leading zeros kept, value LTR. Search: icon at the start, lime text-only submit flush at the end, no focus border.
- **Selection:** checkbox, radio, switch, toggle group; selection is never shown by colour alone.
- **Feedback:** alerts, toasts (sonner), dialogs and sheets, empty states with original illustrations (`Illustration`).
- **Floating:** navy tooltips; popovers that become a bottom sheet on phones (`ResponsivePopover`).
- **Accordion:** rounded tiles with a circular plus that turns into a lime minus.
- **Header (search rail, chosen 2026-12-15 from the header study):** lime announcement bar from the store settings; navy bar with the logo, a white search pill with a lime Search button, an outline Track order pill and a white Log in / My account pill. No section links in the header. Built as `StoreHeader`.

## 6. Arabic-first and bidirectional rules

- Arabic (`ar`, RTL) is the primary interface; English (`en`, LTR) must be equally complete.
- Logical properties only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), never left/right.
- Directional icons (chevrons, arrows) flip in RTL (`rtl:-scale-x-100`). Logos, artwork, brand marks and non-directional icons are never mirrored.
- Wrap Latin names, prices, identifiers and codes in `Ltr` (`ui/ltr`) or `<bdi>`. Player IDs, order numbers and gift codes are always LTR. Mixed titles use `dir="auto"`.
- Prices use Latin digits with Egyptian formatting (`ar-EG-u-nu-latn` / `en-EG`).
- Horizontal rails scroll in the reading direction: in RTL the first item is on the right.

## 7. Content rules

- Never invent business claims: delivery or response times, guarantees, refund policies, customer counts, ratings, certifications, loyalty points or discounts.
- Show a discount only when a real `compareAtPrice` is higher than the price.
- Never ask for a game password. Never write game instructions the catalogue didn't give.
- Any preview page: clearly simulated data, fake order numbers and codes, unreachable in production builds (`notFound()`), and nothing that sends an order, payment, email, SMS or provider request.

## 8. Approved component looks

- **ProductCard** (gift cards and top-ups, one look): the finished artwork floats whole in a 4:5 tile tinted by a blurred, rotated copy of itself (`ProductArt`). Gift card art (5:7) sits low at about 74% width so the badge band stays clear; top-up art is centred at about 86% with 10px corners. Kind badge top-end: a small white pill with a coloured disc (gift card: lime gift on navy; direct top-up: white bolt on royal; login top-up: navy key on lime), at most one promo top-start (lime bestseller/discount, royal new). Beneath, with no container: the name (two lines max), then one line: «يبدأ من», the EGP price, and at its end the flags of the countries it is sold for, whole, each tucked a little under the one before (four on computers, three on phones, one fewer when the price is in thousands). No number and no dots for the rest; no flags when it is sold by area only or cannot be bought now. On a coloured band set `--card-ring` to the band's colour (the thin line between flags). States: hover (name royal, art grows), focus ring, pressed 0.97, out of stock / unavailable (art desaturated, status replaces price). One link per card.
- **CategoryCard:** `editorial` (default: artwork untouched, strong title beneath, lime rule grows on hover) or `framed` (art inset in a light tile, round direction cue turns lime on hover). No price or favourite; the whole card is one link.
- **PackageOptions** `card` (default): option cards with the radio mark, one badge, the package picture or the game's currency art, quantity first (Changa) and unit, the bonus once (`base + bonus`), and a full-width price band that turns royal when chosen. Equal heights. Memberships and passes without units show a neutral icon box and their name and duration. `amount` / `amount-row` are the layout D tiles. A double (the account is topped up twice) has a lime «×2» badge, its picture twice, "325 + 325" in lime and a lime selection; the price box (`DoubleNote`) and a checkout row say all that arrives ("650 UC") and "325 each time, in two top-ups". A discounted package has a crimson (`sale`) badge and glow, «خصم 15%» or «خصم 40 ج.م» as the owner set it, with the old price struck through beside the new one; when its badge already says something else (double, most popular, best value) the discount moves to a small tag in the corner. The price box and checkout say what is saved.
- **Gift card amounts / region:** the real 5:7 card art, the face value apart from the EGP price; amounts follow the region, and an amount the new region doesn't sell is cleared with a warning. One region is a read-only line.
- **Player ID:** fields and rules from the product's configuration, a "where do I find it?" guide, distinct invalid, not found, unavailable, network error and found states.
- **ProductHeader** (layout D): the banner as the page backdrop, the artwork whole beside breadcrumbs, name, fact chips, lead and region note; on phones (≤ 620px) a 104px art beside the title.
- **ProductInfo:** About, How to and FAQ under the kit tabs; a long description folds behind "Read more".

## 9. Responsive behaviour

Phone first, checked at 390px and 1280px. Components lay themselves out by their container width (`@container`) wherever possible.

- **Product and category grids:** 2 columns on phones, then 3, 4, 5–6 as width allows.
- **Rails:** native horizontal scroll with snap; arrows only on wider screens.
- **Banners:** a separate mobile image below 640px; text never sits on the artwork.
- **Product page:** two columns (purchase beside the summary) from 861px. The steps run region, package, account details, so the price is seen before anything is typed. On phones the picture, name and description sit in one card: glass over the banner, white where there is no banner (gift cards), never navy. The buy bar (picture, name, package, price, Buy) is pinned to the bottom below 861px, with the safe-area inset, and steps aside while the summary's own Buy button is on screen; the summary card is a normal surface in three groups (16px between groups on phones, 20px on wide screens, less inside them): the package's name with its picture free at the other end over a soft lime glow (no box around it); the total over the Buy button (44px, 48px on wide screens); the delivery and refund lines, then the payment logos; on wider screens it shows once the packages and the summary are scrolled past. Regions keep the API's order (the ones used in Egypt first), package groups (UC, memberships) are one slim full-width bar (`ToggleGroup` `variant="solid"`): names only, the chosen one navy, sold-out packages wait behind a button, and a focus outline always names its style (`outline-solid`), because `outline-none` removes it.
- **Package options:** 2 columns, then 3 and 4 as the container grows.
- **Header:** phones show a 56px logo row over a 60px search rail; on scroll the logo row slides off and the rail stays pinned with the logo mark. From 1024px one bar, 76px, 64px once scrolled. Search opens full screen on phones and as a dropdown on desktop.
- **Bottom bar:** phones only, floating 12px above the bottom edge (safe area included); hidden on product pages.
- **Footer:** link groups fold into 48px rows on phones and open into columns from 1024px.
- **Touch:** 44px hit areas; hover effects only on devices that can hover; motion stops under reduced motion.

## 10. Artwork requirements

All product artwork is supplied by the user as finished images, shown whole, never recreated, cropped, stretched, recoloured, mirrored or overlaid, and the `$00` / `FLAG` placeholders are never shown.

| Asset                                           | Ratio / size                                                                                                              | Where                            |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Gift card art                                   | 5:7                                                                                                                       | `ProductCard`, gift card amounts |
| Top-up card art                                 | 3:4 (admin slot 600×800; the user's template is about 0.95:1; the card shows either whole, still to be brought into line) | `ProductCard`                    |
| Category art                                    | 4:5                                                                                                                       | `CategoryCard`                   |
| Shortcut and package art, currency art per game | 1:1 (currency art transparent)                                                                                            | shortcuts, `PackageOptions`      |
| Home banner                                     | desktop about 1600×600, mobile about 800×800                                                                              | hero, promo banners              |
| Product page banner                             | 1920×600                                                                                                                  | `ProductHeader` backdrop         |
| Logo                                            | `public/brand/logo-lockup.png`                                                                                            | header, footer                   |

Missing art never breaks a layout: cards show `ArtPending`, shortcuts show initials or an icon, package grids drop the art row.

## 11. Remaining design-related work

- Port the parts in COMPONENTS.md §3 as their pages are built.
- A footer (no approved design yet: ask before building).
- Bring the top-up art ratio of the template and the admin slot into line.
- Favourites and saved game accounts need backend support before they can be real.
