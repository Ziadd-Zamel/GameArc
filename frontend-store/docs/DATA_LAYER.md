# GameArc storefront: data layer

How the store talks to the API. It follows the admin app's (`frontend/`) pattern: one server-only client, read files, server-action services and React Query hooks. There is no UI in it. A page imports a read (Server Component) or a hook (Client Component) and renders the result with the approved components.

Endpoint list: [HANDOVER.md §3a](HANDOVER.md). Backend contracts: `backend/src/modules/*`, `docs/AUTH_AND_CHECKOUT_API.md` (repository root).

## 1. Layout

| Folder                                        | What                                                                                                                                                                                                                                                                       | Runs on                         |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `src/types/*.d.ts`                            | Global types: `ApiResult`, `ApiFailure`, `ServiceResult`, `Paginated`, and every API shape (`StoreHome`, `StoreProductPage`, `Customer`, `MyOrder`, `CheckoutAnswer`, …)                                                                                                   | —                               |
| `src/lib/connection/`                         | `api-client.ts` (the only `fetch` to the API), `store-action.ts` (server action wrapper), `config.ts`, `client-ip.ts` (passes the shopper's IP on to the API: `STORE_SERVER_KEY` + `STORE_TRUST_PROXY`, so its rate limits count shoppers, not the store), `api-logger.ts` | server                          |
| `src/lib/auth/`                               | `tokens.ts` (cookies, JWT expiry, single-flight refresh; used by the proxy), `session.ts` (read and write session cookies)                                                                                                                                                 | server                          |
| `src/proxy.ts`                                | Renews the session before a page renders, then picks the language                                                                                                                                                                                                          | server                          |
| `src/lib/api/*.api.ts`                        | Reads for Server Components, one file per resource (§4): catalogue and settings reads are cached, `user.api.ts` and `order.api.ts` (signed in) never are                                                                                                                   | server                          |
| `src/lib/services/*.service.ts`               | `"use server"` actions: `auth`, `checkout`, `order`, `account`, `catalog`                                                                                                                                                                                                  | server, called from the browser |
| `src/lib/schemas/*.schema.ts`                 | Zod input schemas, copied from the backend's rules; also usable in forms                                                                                                                                                                                                   | both                            |
| `src/lib/errors/`                             | `failure`, `ServiceError`, `unwrap`, `errorMessage` (ar/en), `fieldError`, `retryMessage`                                                                                                                                                                                  | both                            |
| `src/lib/query/`                              | `keys.ts` (every query key), `query-client.ts` (retry and sign-out rules)                                                                                                                                                                                                  | browser                         |
| `src/hooks/`                                  | React Query hooks over the services; `import { … } from "@/hooks"`                                                                                                                                                                                                         | browser                         |
| `src/lib/utils/`                              | `catchError` (pages), `callAction` (hooks), `toMoney`, `newIdempotencyKey`, `isRedirect`                                                                                                                                                                                   | both                            |
| `src/components/providers/query-provider.tsx` | The QueryClient, mounted in `[locale]/layout.tsx`                                                                                                                                                                                                                          | browser                         |

Setup: `API_URL` in `frontend-store/.env.local`: the Development API, `https://dev.api.gamearck.com/api/v1` (copy `.env.example`). It is never sent to the browser.

## 2. Errors (nothing throws until a hook)

- Every call ends as `ApiResult<T>`: `{ ok: true, status, data }` or an `ApiFailure`:
  - `status` (0 when the API was never reached);
  - `kind`: `validation`, `unauthorized`, `forbidden`, `not_found`, `conflict`, `rate_limited`, `unavailable`, `server`, `timeout`, `network` or `unknown`;
  - `message`: the API's English text, for logs only;
  - `code`: `ACCOUNT_EXISTS`, `REFRESH_RACE`, …;
  - `fieldErrors`: from the API's 400s and from the service's own Zod check;
  - `retryAfter`: in seconds, on a 429.
- Server actions return the same failure as a `ServiceResult`. Unexpected throws become `kind: "server"`.
- Hooks throw a `ServiceError`, which carries all of the above. React Query exposes it as `error`.
- **Show customers `errorMessage(error, locale)` or `useErrorMessage(error)`, never `error.message`.** Specific codes get their own words, for example ACCOUNT_EXISTS → "log in to continue".
- Pages: `const [data, error] = await catchError(() => getStoreHome(zone))`, then `if (error?.is("not_found")) notFound()`.
- Retries:
  - reads retry twice, only for `network`, `timeout` and `unavailable`, with backoff;
  - mutations never retry;
  - orders carry idempotency keys, so a manual retry never buys twice.
- Any `unauthorized` error clears the cached customer and orders everywhere.
- In development, every API call is logged in the server terminal, with passwords, tokens, codes and OTPs masked. Turn it off with `API_LOG=off`.

## 3. Session

- **Storage:** tokens are httpOnly, `SameSite=Lax` cookies (`ga_at` access, `ga_rt` refresh). The browser's JavaScript never sees them.
  - Sign-in answers (login, register, checkout, recover) are stored by their service, which returns only the customer.
- **Renewal before pages render:** `proxy.ts` renews both tokens when the access token is missing or has under 10 minutes left. Server Components can't write cookies, so this has to happen before the render.
  - The new cookies are applied to the current request, so the page renders with them.
  - Parallel requests share one refresh; a `REFRESH_RACE` keeps the cookies.
  - A revoked or expired refresh token clears them.
- **Renewal inside actions:** `storeAction` renews once on a 401 and runs the action again. A blocked account, or one whose sessions ended, ends up signed out.
- **Sign-out and password changes:** logout clears the cookies even if the API is unreachable. A password change or reset ends every session (the API's rule), so the hooks mark the customer signed out.

## 4. Reads for Server Components (`lib/api`)

One file per resource, named like the admin app's (`<resource>.api.ts`). Import from the file, for example `import { getStoreHome } from "@/lib/api/home.api"`.

| File                | Function                                                         | API                                                                                                                                                            |
| ------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `zone.api.ts`       | `getZones()`                                                     | `GET /store/zones`                                                                                                                                             |
| `home.api.ts`       | `getStoreHome(zone?)`                                            | `GET /store/home`                                                                                                                                              |
| `shop.api.ts`       | `getStoreShop(zone?)`                                            | `GET /store/shop`                                                                                                                                              |
| `category.api.ts`   | `getStoreCategories()`                                           | `GET /store/categories`                                                                                                                                        |
|                     | `getStoreCategory(slug, { page, limit, zone, kind })`            | `GET /store/categories/:slug`, may answer `{ redirect }` (check with `isRedirect`, `lib/utils/is-redirect.ts`)                                                 |
| `product.api.ts`    | `getStoreProducts({ page, limit, zone, q, kind, tags, series })` | `GET /store/products`                                                                                                                                          |
|                     | `getStoreGames(top)`                                             | `GET /store/games`: the Gift games page above its list                                                                                                         |
| `top-games.api.ts`  | `getTopGames()`, `getPopularDeals()`                             | `GET /store/games` with Steam's top sellers in Egypt: the six games Home and the Steam games banner share, and the popular games at least half off (hot deals) |
|                     | `getStoreProduct(slug, zone?)`                                   | `GET /store/products/:slug`, may answer `{ redirect }`                                                                                                         |
| `store-page.api.ts` | `getStorePage(key)`                                              | `GET /store/pages/:key`                                                                                                                                        |
| `sitemap.api.ts`    | `getStoreSitemap()`                                              | `GET /store/sitemap`                                                                                                                                           |
| `avatar.api.ts`     | `getStoreAvatars()`                                              | `GET /store/avatars`                                                                                                                                           |
| `settings.api.ts`   | `getPublicSettings()`                                            | `GET /settings/public`                                                                                                                                         |
| `user.api.ts`       | `getMe()`                                                        | `GET /users/me` (signed in)                                                                                                                                    |
| `order.api.ts`      | `getMyOrders(query)`, `getMyOrder(id)`                           | `GET /orders/me`, `/orders/me/:id` (signed in)                                                                                                                 |
|                     | `getProductReviewsService` (service only)                        | `GET /store/products/:slug/reviews`                                                                                                                            |

Catalogue reads (and settings) are cached by Next for 60 seconds through `catalogueCache` (`lib/connection/config.ts`), tagged `store` plus their own tag (`home`, `product:<slug>`, …). Signed-in reads are never cached.

## 5. Hooks (`src/hooks`)

| Hook                                                                         | Does                                                                                                                                                         |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `useSession()`                                                               | the customer, `null` when signed out, `undefined` while loading                                                                                              |
| `useLogin()`, `useRegister()`, `useSendRegisterOtp()`                        | sign in; sign up (step 1 texts the code when `otpRequired`)                                                                                                  |
| `useLogout()`, `useLogoutAll()`                                              | sign out this device / every device                                                                                                                          |
| `useForgotPassword()`, `useResetPassword()`                                  | reset by emailed link                                                                                                                                        |
| `useSendEmailCode()`, `useVerifyEmail()`                                     | verify the account email                                                                                                                                     |
| `useSendRecoveryCode()`, `useRecoverAccount()`                               | take an account back by email code                                                                                                                           |
| `useUpdateMe()`, `useChangePassword()`, `useAvatars()`                       | profile                                                                                                                                                      |
| `useVerifyPlayer()`                                                          | check a Player ID: `valid` is `true`, `false` (show `message`) or `null` (the game can't be checked)                                                         |
| `useServers(packageId)`                                                      | servers to pick from; send `listId` as `serverListId`                                                                                                        |
| `useSteamCountries(packageId)`                                               | the account countries a Steam game edition can be sent to; send the chosen one as `fields.STEAM_COUNTRY`                                                     |
| `useCheckout()`                                                              | new customer: account + order, then Cashly. Keeps an idempotency key per attempt; `newAttempt()` when the cart changes                                       |
| `usePlaceOrder()`                                                            | signed-in customer: order, then Cashly. Same idempotency handling                                                                                            |
| `usePayOrder()`, `useCancelOrder()`                                          | payment link again; cancel an unpaid order                                                                                                                   |
| `useSendSteamInvite(id)`                                                     | a new Steam invite link for an order with `waitingFor: "NEW_INVITE"`                                                                                         |
| `useMyOrders(query)`, `useMyOrder(id, { poll })`                             | order history; one order, polling every 5s while it is pending, paid or processing                                                                           |
| `useQuote(input, userId)`                                                    | today's price of an order with its discount and what became of the code; the last price stays until the new one arrives. Send its `total` as `expectedTotal` |
| `useSavedAccounts(productId, enabled)`, `useRemoveSavedAccount(productId)`   | the game accounts already topped up in a product (signed in); forget one                                                                                     |
| `useReviewOrder(id)`                                                         | stars and a comment for a delivered order, once                                                                                                              |
| `useProductReviews(slug, first)`                                             | approved reviews, "load more" from the server's first page                                                                                                   |
| `useProductSearch(q, opts)`                                                  | live search: debounced 300ms, from 2 characters, keeps the previous results while loading                                                                    |
| `useProducts(query, initialPage)`, `useCategoryProducts(query, initialPage)` | "load more" lists, starting from the server's first page                                                                                                     |
| `useProduct(slug, { zone, initialData })`                                    | a product refreshed in the browser                                                                                                                           |
| `useErrorMessage(error)`                                                     | `{ message, field(name), retry, kind, code }` in the page's language                                                                                         |

The checkout and order hooks send the browser to the payment page (Cashly, or Just2Pay for a card) when there is a payment link. `paymentProvider` picks it, from the public settings' `paymentMethods`. Pass `{ redirectToPayment: false }` to handle it yourself.

## 6. Usage

Server Component:

```tsx
const [home, error] = await catchError(() => getStoreHome("EG"));
if (error) return <EmptyState … />; // kit component, with errorMessage(error, locale)
return <HeroCarousel slides={home.slides.map(…)} />;
```

Client Component:

```tsx
const login = useLogin();
const { message, field } = useErrorMessage(login.error);
login.mutate({ email, password });
// login.isPending, field("email"), message
```

Checkout:

```tsx
const checkout = useCheckout();
checkout.mutate({
  name,
  email,
  phone,
  password,
  acceptTerms: true,
  packageId,
  quantity,
  fields: { PLAYER_ID },
});
// error.code === "ACCOUNT_EXISTS" → offer login, then usePlaceOrder()
```

## 7. Rules

- Only `lib/connection/api-client.ts` calls the API. Pages, components and hooks never `fetch` it.
- The client sends `Accept-Language` (the page's locale) on every call, so the API answers in that language: one `name`, `description`, `title`… instead of `nameEn` / `nameAr`. Public reads are cached per language.
- New endpoint:
  1. add a type in `src/types`;
  2. add a schema in `lib/schemas` (copy the backend's rules);
  3. add a read in its resource file in `lib/api` (Server Components; a new resource gets a new `<resource>.api.ts`) and/or a service in `lib/services` (wrapped in `storeAction`, with the right `auth`);
  4. add a hook in `src/hooks`, with its key in `lib/query/keys.ts`.
- Never log or cache secrets: tokens, passwords, OTPs, gift card `codes`.
- Previews and demos never call `placeOrderService`, `checkoutService`, `payOrderService` or `verifyPlayerService` against a real API.

## 8. Verified (2026-12-14, against the local API)

- **Data shapes:** every catalogue read and the public settings returned the shapes in `src/types`: home, shop, categories, a category, products with paging, a product with regions and packages, servers, a text page, the sitemap, avatars and search.
- **Error paths:**
  - a missing product → `not_found`;
  - bad input → `validation` with `fieldErrors` (before any API call);
  - signed-out reads and actions → `unauthorized`;
  - the session read signed out → `null`.
- **Not tested:** signing in, checkout and orders. They need a customer account, and creating one was out of scope.
