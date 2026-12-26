# Customer authentication and checkout API

Contract for the customer storefront (not built yet). Every path is under `/api/v1`. The live, generated
reference is the OpenAPI document (`/docs` in development); this page explains how the pieces fit.

Errors always have the shape `{ "error": { "message": string, "details"?: unknown } }`.

## Language

Send `Accept-Language: ar` or `en` on every request (Arabic when missing). Store-facing answers come in that
language: every `xEn` / `xAr` pair is one field `x` (`name`, `description`, `title`, `productName`…), falling
back to the other language when one is empty. This applies to `/store/*`, `GET /settings/public`,
`POST /checkout` and the customer's own orders (`POST /orders`, `/orders/me*`). Answers vary by language
(`Vary: Accept-Language`). The admin app's routes keep both languages.

## Session policy

| Account           | Access token                                | Refresh token                                                             |
| ----------------- | ------------------------------------------- | ------------------------------------------------------------------------- |
| Customer (`USER`) | 7 days (`CUSTOMER_ACCESS_TOKEN_EXPIRES_IN`) | 15 days, rotated on every refresh (`CUSTOMER_REFRESH_TOKEN_EXPIRES_DAYS`) |
| Staff (`ADMIN`)   | 15 minutes (`JWT_ACCESS_EXPIRES_IN`)        | 7 days, rotated (`REFRESH_TOKEN_EXPIRES_DAYS`)                            |

- The lifetime is picked from the role stored on the server. Request bodies are strict: a client can't send a
  role, a lifetime or a user id.
- Each sign-in opens a **session** (one device). The access token carries its id (`sid`). Every authenticated
  request checks in the database that the session is open, the account is active and its role is unchanged.
  So these take effect on the **next request**, even though the token hasn't expired:
  blocking, deletion, a role change, logout, logout-all, a password change or reset, account recovery and
  refresh-token reuse. Unblocking does not reopen old sessions.
- The longest one sign-in lasts, however often it is refreshed: customers 180 days (`CUSTOMER_SESSION_MAX_DAYS`), staff
  30 days (`STAFF_SESSION_MAX_DAYS`), counted from the sign-in. Then both tokens answer 401 and the password is asked again.
- Rolling session: each refresh returns a new pair with full lifetimes (7 days and 15 days). The old refresh
  token stops working at once. Presenting an already-used refresh token is treated as theft and ends every
  session of the account. If the refresh token expires (15 days without a refresh), the customer logs in again.
- Parallel refreshes: the same refresh token sent again within 30 seconds of its rotation, in a session that is
  still open, is answered `401` with `details: { "code": "REFRESH_RACE" }` and ends nothing (two tabs or
  server components refreshing at once). Use the newest tokens your app already stored; never show the login for
  this code. Still refresh **one at a time** (one shared in-flight promise per session) so this stays rare.
- 401 `Session ended, sign in again` / `Invalid or expired token`: refresh once; if refresh fails, show the login.

## Registration (two steps: the emailed code first)

The account is created only after the customer types the 6-digit code emailed to the address, so every new
account starts with its email verified.

**Step 1** `POST /auth/register/send-otp`

```json
{ "name": "Nour Ali", "email": "nour@example.com", "phone": "01001234567", "password": "…", "locale": "ar" }
```

- Checks the details (nothing is saved but the codes) and emails the code in `locale`.
- `200 { "email", "emailCode": { "expiresInSeconds": 600, "resendInSeconds": 60 }, "phone", "otpRequired" }`.
  With the SMS code switched on (`requirePhoneOtp`) an SMS code is sent too (`otpRequired: true`).
- `409` `details: { "code": "ACCOUNT_EXISTS" }`: the email **or** phone has an account (same answer for both).
- `429`: a new code only every 60 seconds and 5 an hour per email (plus the per-IP limits).

**Step 2** `POST /auth/register`

```json
{ "name": "Nour Ali", "email": "nour@example.com", "phone": "01001234567", "password": "…", "emailCode": "123456", "otp": "654321" }
```

- `emailCode` always; `otp` only when the store asks for the SMS code (`requirePhoneOtp`; off while `SMS_PROVIDER=off`).
- `201` — same shape as login, signed in at once:

```json
{ "user": { "id": "…", "email": "nour@example.com", "role": "USER", "emailVerified": true, … },
  "accessToken": "…", "refreshToken": "…" }
```

- `400 Invalid or expired code`: wrong, expired, used, or locked after 5 wrong tries (ask for a new one).
- `409` `details: { "code": "ACCOUNT_EXISTS" }` as in step 1.

## Login, refresh, logout

| Request                 | Body                  | Answer                                                                                                                                                    |
| ----------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /auth/login`      | `{ email, password }` | `200 { user, accessToken, refreshToken }`; `401` wrong email or password (same for unknown emails); `403` blocked                                         |
| `POST /auth/refresh`    | `{ refreshToken }`    | `200 { accessToken, refreshToken }` (both new); `401` expired, revoked, reused or blocked; `401` + `REFRESH_RACE`: a parallel copy, use the newest tokens |
| `POST /auth/logout`     | `{ refreshToken }`    | `204`; this device's access and refresh tokens stop working                                                                                               |
| `POST /auth/logout-all` | — (Bearer)            | `204`; every device of the account is logged out                                                                                                          |

`/auth/login` is for customers only: a staff account gets the same `401` as a wrong password and signs in on
`/auth/admin/login`. Changing the password (`POST /users/me/password`) is limited like failed logins.

## Email verification (signed in)

| Request                      | Body          | Answer                                                                                                |
| ---------------------------- | ------------- | ----------------------------------------------------------------------------------------------------- |
| `POST /auth/email/send-code` | `{ locale? }` | `200 { expiresInSeconds: 600, resendInSeconds: 60 }`; `429` wait / hourly cap; `409` already verified |
| `POST /auth/email/verify`    | `{ code }`    | `200 { user }` (`emailVerified: true`); `400 Invalid or expired code`                                 |

Rules: 6 digits, 10 minutes, 5 wrong tries, one use, a new code replaces the old one, 60 s between sends and
5 sends an hour per account, per-IP limits on top. After 10 wrong codes in 24 hours (across codes) the account
waits a day: no new code is sent and none is accepted. A code works only in the session that asked for it.
Verifying ends the account's **other** sessions.

## Account recovery by code (inline, e.g. on the checkout page)

| Request                        | Body                        | Answer                                                                                  |
| ------------------------------ | --------------------------- | --------------------------------------------------------------------------------------- |
| `POST /auth/recover/send-code` | `{ email, locale? }`        | always `204` (reveals nothing)                                                          |
| `POST /auth/recover/verify`    | `{ email, code, password }` | `200 { user, accessToken, refreshToken }`; `400 Invalid or expired code`; `403` blocked |

Customer accounts only: a staff account gets no code (still `204`) and uses the reset link. The same email-code
limits apply, including the 24-hour lock after 10 wrong codes.

The emailed reset link (`/auth/forgot-password` → `/auth/reset-password`) proves the email the same way. One
link a minute per account (always `204`). The link points at `APP_URL` (the store).

### Ownership rules (account pre-hijacking)

- An email is proof of ownership only once its owner proves it (a verification code, a recovery code or a reset
  link). A matching email never moves an order to an account.
- **Recovery** (code or link) makes the account the email owner's. It sets the new password, marks the email
  verified, ends every session and voids every outstanding code and link. Anyone who registered with that email
  first is locked out.
- If the account was **not verified** before the recovery, its earlier orders are hidden from the customer API.
  They may belong to whoever registered first. They stay in the database for accounting and support. A verified
  account recovering its password keeps its orders.

## Checkout

### New customer (`POST /checkout`, header `Idempotency-Key: <uuid>`)

```json
{
  "name": "…",
  "email": "…",
  "phone": "…",
  "password": "…",
  "emailCode": "…",
  "otp": "…",
  "acceptTerms": true,
  "packageId": "…",
  "quantity": 1,
  "fields": { "PLAYER_ID": "5123456789" },
  "serverListId": "…"
}
```

No price, no user id, no zone: the server prices the order (Egypt). `emailCode`: the sign-up code from
`POST /auth/register/send-otp` (required; `400 Invalid or expired code` otherwise).

`201`:

```json
{ "user": { …, "emailVerified": true }, "accessToken": "…", "refreshToken": "…",
  "order": { "id": "…", "number": 100023, "status": "PENDING_PAYMENT", "totalPrice": "500.00", … },
  "payment": { "status": "READY", "paymentUrl": "https://cashlyeg.me/pay/ps_…", "amount": "500", "retryPath": null } }
```

- `payment.status`:
  - `READY`: store the session, then redirect to `paymentUrl`.
  - `PAID`: test mode, nothing to pay.
  - `UNAVAILABLE`: Cashly failed. The account, session and order are kept. Store the session and call
    `POST {retryPath}` (= `/orders/me/{id}/pay`) signed in.
- The same `Idempotency-Key` again (a retry, a double click or a parallel copy) returns the same order and
  account. It answers only with the same email and password (a new session is issued); otherwise `409`.
- `409 ACCOUNT_EXISTS`: no account is created and nothing is overwritten. Show inline login (or recovery), keep
  the form state in the page, then place the order signed in.
- `503`: online payment is off (before anything is created). `400`: invalid package, region, fields or quantity.

### Signed-in customer (`POST /orders`, optional header `Idempotency-Key`)

Body `{ packageId, quantity, fields, serverListId, couponCode, expectedTotal }`. The order belongs to the account in the token. Answers
the order with `paymentUrl` (or none: retry `POST /orders/me/{id}/pay`).

### Discounts (`POST /orders/quote`, signed in or not)

Body `{ packageId, quantity, fields, couponCode, replacesOrderId }`. Saves nothing. Answers
`{ currency, subtotal, discount: { kind, amount, code } | null, total, coupon: { code, status, minOrder } | null, firstPurchaseHeldBy, doubleTaken: { reason, order } | null }`.

- `discount.kind`: `COUPON` or `FIRST_PURCHASE` (dashboard → Discounts). They never add up: the bigger one counts, and
  the code is then `BEATEN`. The first-purchase discount can differ by the order's size (`firstPurchase.levels` in
  `/settings/public`). A discount may sell below the supplier's cost: that is the owner's choice.
- Send `couponCode` and the `total` shown as `expectedTotal` with `POST /orders` or `POST /checkout`. The server works
  the price out again: `409 PRICE_CHANGED` when it is now higher, `409 COUPON_<status>` when the code no longer works.
- Codes don't work on a double (`deliverTimes` 2): `NOT_FOR_THIS`. The first-purchase discount does.
- A double is sold once per customer account and once per game account (each double package by itself), one per order.
  `doubleTaken.reason`: `USED` (this customer had it), `GAME_ACCOUNT` (that player ID had it), `UNPAID` (their own unpaid
  order holds it; `order` names it). Placing it answers `409 DOUBLE_<reason>`; no account is created. A cancelled or
  refunded order gives it back unless a top-up arrived. Staff orders are not limited.
- An unpaid order holds its use of a code; a cancelled or refunded one gives it back.

### Double top-up, saved accounts, reviews

- A package with `deliverTimes: 2` tops up the same account twice for one price. An order that got only one is `FAILED`
  ("Only 1 of 2 delivered"); trying again buys only what is missing.
- `GET /orders/me/accounts?productId=` lists the game accounts topped up before (never passwords);
  `POST /orders/me/accounts/remove` forgets one.
- `POST /orders/me/{id}/review` (delivered orders, once): `{ rating, comment }`. It shows on the product after a team member
  approves it. `GET /store/products/{slug}/reviews` lists the approved ones.

### Payment return and tracking

- `paymentProvider` (`CASHLY` or `JUST2PAY`) in the order, checkout and `/orders/me/:id/pay` bodies picks how to pay, from
  `paymentMethods` in `GET /settings/public`. Left out: Cashly, or for `/pay` the one the order was last sent to. One that
  is not offered answers 400. Card payments: [JUST2PAY.md](JUST2PAY.md).
- The payment page sends the customer back to `{APP_URL}/orders/{orderId}`. No token is ever in that URL.
- The storefront reads the order with `GET /orders/me/{id}` (signed in). Status goes
  `PENDING_PAYMENT → PAID → PROCESSING → COMPLETED` (or `FAILED` / `CANCELED` / `REFUNDED`). Gift card `codes`
  appear once the order is delivered, only to its owner.
- `GET /orders/me` lists them. `POST /orders/me/{id}/cancel` cancels an unpaid one. Unpaid orders are
  cancelled automatically after the store's payment window; a payment that still arrives is accepted.

### Payment verification (server side)

A Cashly webhook is only a hint. Before an order becomes `PAID`, the server asks Cashly's authenticated API
(`GET /api/v1/intention/:clientSecret`). It requires:

- status confirmed;
- the invoice was made for this order (`merchant_order_id`);
- amount ≥ what the page asked, compared in integer piasters;
- currency = the order's (the one stated in the payment, else the invoice's own).

Otherwise nothing is paid or fulfilled. The reason is kept on the order (`paymentIssue`), and the status check
retries every few minutes. Duplicate and parallel webhooks pay the order once and wake fulfilment once.
An order keeps one payment page: parallel `/orders/me/{id}/pay` requests all get the same page. If a second,
different page of the same order is paid anyway, the order is still delivered once and `paymentIssue` says to
refund the extra payment (activity `payment.paid_twice`).

## Next.js integration (recommended)

- Keep tokens **server side**: Route Handlers / Server Actions call the API and store the access and refresh
  tokens in `Secure`, `HttpOnly`, `SameSite=Lax` cookies (or an encrypted session cookie, as the dashboard does
  with NextAuth). Never store them in `localStorage`, never put them in URLs, query strings, analytics or error
  reports.
- `SameSite=Lax` keeps the session when Cashly redirects back (a top-level GET navigation). Mutations stay
  same-site POSTs; add a CSRF token or check `Origin` on the storefront's own POST handlers.
- Checkout flow: submit → server action calls `POST /checkout` → sets the cookies → returns `paymentUrl` →
  the browser navigates to it. On return, the order page reads `GET /orders/me/{id}` with the cookie session.
- Refresh in the server when the access token is near expiry (or on a 401), and rotate the stored refresh token
  every time. Refresh calls for one session must be serialised: a reused refresh token logs the user out everywhere.
- The API's CORS allow-list (`CORS_ORIGIN`) must include the storefront origin only if the browser calls the API
  directly. With server-side calls it doesn't.
