# GameArc store UI study

Who we compared against, what each does well, and what GameArc takes from it.
Checked on 11 Dec 2026 at desktop size (1280 px): Codashop (Egypt, Arabic), SEAGM (Arabic), Midasbuy (Egypt, Arabic), Eneba, and Acwady's store.

## What the market does

| Piece       | Codashop                                                            | SEAGM                                                                 | Midasbuy                                                                           | Eneba                                                   |
| ----------- | ------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Page colour | Deep purple page, white step cards                                  | Charcoal                                                              | Navy with a game hero                                                              | Purple                                                  |
| Game tiles  | Image-first, name under it, corner tag (10%, new)                   | Icon + name                                                           | n/a                                                                                | Image, brand strip, region, "From" price, cashback chip |
| Buying flow | 4 numbered steps on one page: ID → pack → details → pay             | Two columns: packs on one side, sticky order summary on the other     | Category tabs (UC, Prime…) then pack grid, payment filter on the side              | n/a                                                     |
| Pack card   | Name + coin, tinted price strip at the bottom, "best seller" ribbon | Row: coin, amount, new price, struck old price; selected row outlined | Big coin art, amount + bonus, price, struck price, orange discount chip, "hot" tag | n/a                                                     |
| Player ID   | Field with a "?" help button and an example under it                | Field in the summary                                                  | Pill button "enter your player ID" in the hero                                     | n/a                                                     |
| Main button | Sticky pill at the bottom with cart icon                            | Full-width solid button in the summary                                | Pill                                                                               | Solid                                                   |

## What works everywhere

1. **Images carry the page.** Game art is the colour. Chrome around it stays quiet: no outlines, no decorative bars.
2. **One clear path.** Numbered steps (Codashop) or a sticky summary (SEAGM): the customer always sees what's left and what it costs.
3. **Price is the loudest text on a pack.** The amount sits on top, the price sits at the bottom on its own band, and the old price is struck through beside it.
4. **Deals are small, sharp tags**, never whole coloured cards: "best seller", "-10%", "+600 bonus", "hot".
5. **The selected pack is unmistakable:** a thick brand outline plus a tick, not just a colour shift.
6. **The buy button never scrolls away** on long pack lists.

## Where they fall short (our chance)

- Codashop and Midasbuy pile on popups, banners and mascots; the pack grid gets lost. → GameArc stays calm.
- Small grey 10–11 px text everywhere (Codashop helper text, SEAGM struck prices). → Nothing under 13 px.
- Dark-only pages. → GameArc works in light and dark.
- The player ID is just typed and trusted. → GameArc shows the account name after checking the ID, where the provider allows it.

## GameArc decisions per component

| Component        | Decision                                                                                                                                                                                      |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Game tile        | 4:5 image with rounded corners, name under it in 15 px semibold, optional corner tag (discount = lime, new = royal). Hover lifts the image slightly.                                          |
| Pack card        | Coin icon + amount (bonus "+600" in lime chip), price band at the bottom on a soft tint, old price struck. Selected: 2 px royal outline + royal tick in the corner. Ribbon for "best seller". |
| Buying steps     | Numbered step cards: royal number circle, title, content. Same look on every product page.                                                                                                    |
| Player ID field  | Field with help icon, example under it, "check" button inside; on success a green row with the account name.                                                                                  |
| Payment method   | Radio cards in a grid: logo slot, name, fee line; selected = royal outline + tick.                                                                                                            |
| Order summary    | Sticky card: pack, player ID, fees, total in large type, full-width lime "Pay now".                                                                                                           |
| Category row     | Icon chips you can scroll sideways; active chip filled navy (light) / lime (dark).                                                                                                            |
| Empty / error    | Spot illustration (two game cards, lime sparkles) + one sentence + one button.                                                                                                                |
| Tabs             | Lime pill on a quiet track (product sections); line tabs inside cards.                                                                                                                        |
| FAQ              | Soft filled rows, numbered 01, 02… in royal, no outlines.                                                                                                                                     |
| Dashboard tables | Keep the existing table builder: royal-tint header bar, raised card.                                                                                                                          |
