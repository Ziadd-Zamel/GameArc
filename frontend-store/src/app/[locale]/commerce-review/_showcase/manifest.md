# Commerce review: phase 2 checklist

Route: `/ar/commerce-review` and `/en/commerce-review`. It uses the same gate as `/design-review`: `notFound()` when `allowIndexing` is set, which only the public production build sets. It is also marked noindex. The page uses simulated data only (`data.ts`). Nothing on the page buys, pays, looks up a provider or sends anything.

Status: **every composition is a proposal. Nothing has been chosen.**

## Decisions to make

| # | Family | Proposals | Question for you |
|---|---|---|---|
| 1 | Gift card card (5:7) | A footer · B inset · C artwork as the card | Which one? |
| 2 | Top-up card (3:4) | A clean clickable · B always-visible CTA · C fused navy panel | Which one for grids? Is C kept for a featured shelf? |
| 3 | Category card (4:5) | A cover with the title over a scrim · B title beneath · C framed tile | Title over the artwork, or beneath it? |
| 4 | Circular shortcut | clean · neutral outline · lime outline; sizes 64/80/96/112 | Which treatment, and which size for the home rail? |
| 5 | Package option | A tile · B row · C chip | Which one for top-ups? Is the chip kept for gift card denominations? |

## Rules applied in every proposal

- Artwork is never cropped, stretched, mirrored or decorated.
  - The frame covers only when the source is within 3% of the frame's ratio. Otherwise it is shown whole (letterboxed).
  - Missing art shows a neutral fallback. Undelivered templates show a striped stand-in with the name and ratio.
  - The only overlay is the title on category proposal A, on a scrim along the lower edge.
- At most one promo per card. A real discount beats "new" or "bestseller". There are no points, ratings or invented discounts.
- Each card has one link (the stretched title). The favourite button sits outside the link, so no interactive elements are nested.
- No state changes a card's size. Hover only adds a shadow, a 2px lift and a title tint, and only on pointer devices.
- Gift cards show the face value (USD) separately from the EGP selling price.
  - "From" is shown when there are several packages; an exact price when there is one.
- There is no add-to-cart, because every product needs a package choice and there is no cart.
- Package selection is one radiogroup.
  - Arrow keys follow the reading direction; Home and End jump; disabled options are skipped.
  - The selected option shows a border, a fill and a check mark, so it doesn't rely on colour alone.
- Money uses Latin digits: "55 ج.م" in Arabic and "EGP 55" in English, isolated with bdi. IDs are LTR strings that keep their leading zeros.
- Grids and rails respond to their container (container queries), not the viewport.
- Reduced motion turns off lifts, zooms, shimmer and smooth scrolling.

## Not supported by the backend, so not designed (or marked as proposals)

- Cart and coupons. An order is one package × quantity, with a maximum of 10.
- Wishlist storage. The favourite toggle is visual only.
- Saved player accounts. They are shown as proposals.
- Variable amounts. Every package has a fixed price.
- Choosing the payment method in the store. Cashly picks it on its own page, so the selector is presentational.
- Official payment logos. Names and generic icons are used, with no imitation logos.
- A face value field on `ProductCard`. Gift card cards need this API field before they can show face values.

## Assets

- **Real:** PUBG Mobile 3:4 art and banner; Valorant and Age of Empires square icons; the 9 category covers (4:5).
- **Catalogue stand-ins (labelled "temporary"):** Free Fire, Delta Force and Marvel Rivals 3:4; the Free Fire banner.
- **Not delivered:** every 5:7 gift card template, the Genshin art, all mobile banner sources (800×800) and shortcut icons for gift card brands.

## Research applied (in-app browser, 375px, 2026-12-13)

- **Acwady:**
  - Circular shortcuts about 67px with the label beneath; we kept 64–80px with labels on up to two lines.
  - The heart and the "out of stock" ribbon sit on the art; we moved all UI off the artwork.
  - Small art sits on a large blurred backdrop, which wastes space; we used a plain letterbox instead.
- **Codashop EG:**
  - Tiles are name-only and their heights vary with the title; we clamp titles to two lines and pin the price to the bottom.
  - Package tiles are two-column radios with a price band.
  - Arabic shows a "Points 2050" bidi flip; we isolate units in LTR.
- **Midasbuy EG:** packages show large units, a "+bonus" line and a strikethrough price; we kept the bonus as the catalogue's own text, never a computed percentage.

## Verification

See the phase 2 report for the widths and locales captured.
