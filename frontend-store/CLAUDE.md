@AGENTS.md

## Start here

- `docs/HANDOVER.md`: status, approved decisions, architecture, working rules and the page build order.
- `docs/DESIGN_SYSTEM.md`: the approved design rules (tokens, colour roles, RTL, responsive, artwork). Read it before any UI work.
- `docs/COMPONENTS.md`: every component, its looks and file, and what is not ported yet.
- `docs/DATA_LAYER.md`: how the store calls the API (client, session, services, hooks, error handling).

The code is the source of truth; keep these documents in step with it.

## Storefront rules

- Branches: never commit to or push `main` or `dev`. Each change goes on its own branch from the latest `origin/dev` and reaches `dev` by a pull request the user merges. Commit only with approval; never deploy without approval.
- Mobile first: base classes are the phone layout; breakpoints and container queries add larger layouts. Every action stays reachable on a phone.
- Tailwind only, with the tokens in `src/styles/globals.css`. No other `.css` files; hand-written CSS only when Tailwind can't express it, and then only in `globals.css`.
- `src/components/ui/` is the basic kit (restyled shadcn/ui) only. Store parts go in `src/components/features/<feature>/`. Reuse them; never rebuild or restyle a kit piece. A new look is a new `variant`, never a copy.
- The design is approved. Build pages by assembling the components; port approved parts from commit `a64dc65` (`git show a64dc65:frontend-store/<path>`) when needed, matching their look in Tailwind. No unrequested redesigns or polish.
- Arabic (RTL, default) first, English (LTR) equally complete: logical properties, `Ltr`/`<bdi>` for Latin text, IDs and prices, never mirror logos or artwork.
- Artwork is shown whole and never recreated, cropped, stretched or overlaid; never show the `$00` / `FLAG` placeholders; no placeholder game art on real pages.
- Never invent business claims, prices, discounts, availability, delivery times, guarantees or refund policies. Never ask for a game password, except on a login top-up product whose checkout fields an admin explicitly configured with a `PASSWORD` field (owner-approved for login top-ups only). That field is always a hidden input, is never stored in the browser (sessionStorage, localStorage, URLs, analytics or error reports) and is never shown back; the purchase draft keeps it in memory only.
- Any preview page stays unreachable in production (`notFound()` when `process.env.NODE_ENV === "production"`), uses simulated data only, and never sends orders, payments, emails, SMS or provider requests.
- Don't change the backend, database, API contracts or the admin app without approval.
- Locally the store uses the Development API (`.env.example`); Development is the source of truth for the catalogue. Never the Production API: `src/lib/connection/config.ts` refuses it.
- Data: only `src/lib/connection/api-client.ts` calls the API. Pages use `src/lib/api` reads (Server Components) or `src/hooks` (Client Components); never `fetch` the API elsewhere. Show `errorMessage(error, locale)`, never the API's raw message.
- While the user is iterating on UI details, just make the edits. Run `npm run check` (typecheck + lint) before a commit; `npm run build` for larger changes.
