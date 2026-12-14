@AGENTS.md

## Start here

- `docs/HANDOVER.md`: status, approved decisions, architecture, rules and the page build order.
- `docs/DESIGN_SYSTEM.md`: the approved design rules (tokens, colour roles, RTL, responsive, assets, real vs simulated). Read it before any UI work.
- `docs/COMPONENTS.md`: every component, its variants, props, states and file.
- `docs/DATA_LAYER.md`: how the store calls the API (client, session, services, hooks, error handling).

The code is the source of truth; keep these documents in step with it.

## Storefront rules

- The design is approved and complete. Build pages by assembling the existing components; never redesign or restyle them. The kit (`src/components/ds/`, `src/styles/ds*.css`) is locked.
- One component per family: a new look is a new `variant` of the existing component, never a copy. Never delete a variant because it is not the default. Make a new component only for a need nothing covers.
- Arabic (RTL, default) first, English (LTR) equally complete: logical CSS properties, `<bdi>`/`Ltr` for Latin text, IDs and prices, never mirror logos or artwork.
- Artwork is shown whole and never recreated, cropped, stretched or overlaid; never show the `$00` / `FLAG` placeholders.
- Never invent business claims, prices, discounts, availability, delivery times, guarantees or refund policies. Never ask for a game password.
- The review pages were removed after approval; they and their simulated data are in commit `a64dc65` (`git show a64dc65:frontend-store/<path>`), including the product page layout D markup. Any new preview page must stay unreachable in production through the `allowIndexing` gate (`notFound()`), use simulated data only, and never send orders, payments, emails, SMS or provider requests.
- Don't change the backend, database, API contracts or the admin app without approval. Work on `dev`; commit only with approval; never push to `main` or deploy without approval.
- Data: only `src/lib/connection/api-client.ts` calls the API. Pages use `src/lib/api` reads (Server Components) or `src/hooks` (Client Components); never `fetch` the API elsewhere. Show `errorMessage(error, locale)`, never the API's raw message.
- Run `npm run check` (typecheck + lint) before saying a task is done; `npm run build` for larger changes.
