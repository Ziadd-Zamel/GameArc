# GameArc engineering handbook

Original inventory references use commit 68f686c. Updated behavior and §9 references use dev through 1187585. Paths start at repository root unless a shorter base is given. Brief refers to the owner’s original business and engineering instructions.

## 1. Business

GameArc sells to Egyptian players in Arabic and English. A top-up credits the account identified by the buyer. A gift card delivers a code. The brief gives PUBG UC and Free Fire diamonds as examples of the first and Steam and PlayStation cards as examples of the second. These are examples, not verified stock. Confirm current denominations and required player fields before publication (docs/prompts/product-data-prompt.md:3–18).

Customers pay the configured Egyptian zone price in EGP. Cashly handles online collection. Wholesale suppliers are settled mainly in USDT according to the brief. Software compares offers in USD and shows estimated gross profit after converting cost into the sale currency. The sale price is configured independently. Neither settlement nor accounting net profit is established by that calculation (backend/src/modules/products/packages.service.ts:344–358, backend/src/modules/orders/orders.service.ts:90–101, backend/src/modules/payments/payments.service.ts:184–225).

FoxReload, GalaxyLink and GamesDrop support ordering. G2Bulk supports account and inventory discovery. Credentials, stock, settings, buyer inputs and purchase mode constrain routing. A paid order can wait for manual release, and an uncertain purchase blocks another attempt.

Coolify Dev from `dev` and Production from `main` are the only two lasting environments. Dev is the source of truth for the commercial catalogue, published to Production with `ops/catalogue` (docs/CATALOGUE_MIGRATION.md). Local storefront and dashboard use the Dev API; a local backend uses a throwaway `*_test` database (docs/DEVELOPMENT.md). Dev automatically deploys pushes to dev. Deployments share image storage with separate write paths. Payment modes must remain separate (docs/COOLIFY_DEPLOYMENT.md:588–599). See §9 for configuration details.

### Current supplier plan

Provider activation and credentials are environment-specific. G2Bulk is provisioned inactive.

## 2. Architecture

```mermaid
flowchart LR
  Buyer --> Store[Next.js storefront]
  Staff --> Admin[Next.js dashboard]
  Store --> API[Express API]
  Admin --> API
  API --> Identity[Auth and users]
  API --> Catalog[Store, products, zones, regions and content]
  API --> Ops[Providers, settings, activity and overview]
  API --> Sales[Checkout, payments and orders]
  Identity --> SMTP
  Catalog --> Uploads --> R2
  Catalog --> FX[Exchange rates]
  Sales --> FX
  Sales <--> Cashly
  Sales --> Worker[Fulfilment and reconciliation]
  Worker <--> Adapters[Supplier adapters]
  Ops --> Adapters
  Identity & Catalog & Sales & Ops & Worker --> DB[(Prisma and PostgreSQL)]
```

Logical boundaries within the API. See docker-compose.prod.yml:16–189, backend/src/app.ts:21–80, backend/src/routes.ts:25–53, backend/src/modules/auth/auth.service.ts:369, backend/src/modules/uploads/uploads.service.ts:56–73 and §5. Webhooks take raw bytes before JSON parsing. Local disk serving is conditional. Outside production Swagger and its OpenAPI JSON are mounted at `/docs` and `/docs/openapi.json` (backend/src/docs/docs.routes.ts:8–12, backend/src/app.ts:53–77).

## 3. Data model

All line numbers below refer to backend/prisma/schema.prisma. Ownership denotes the primary feature. Scalars include keys and operational fields. Relation names use Prisma cardinality, with ? for optional and [] for many.

Model | Feature | Purpose | Scalar fields | Relations
---|---|---|---|---
User L20 | users | Customer or staff identity | id, email, phone, name, password, role, isPhoneVerified, zoneId, isActive, emailVerifiedAt, ordersVisibleFrom, avatarId, createdAt, updatedAt | zone → Zone?, avatar → Avatar?, refreshTokens → RefreshToken[], sessions → UserSession[], emailChallenges → EmailChallenge[], tokens → Token[], orders → Order[], activities → ActivityLog[]
Avatar L62 | avatars | Selectable profile image | id, imagePath, isActive, sortOrder, createdAt, updatedAt | users → User[]
Zone L77 | zones | Sales territory and currency | id, code, nameEn, nameAr, dialCode, currencyCode, currencyEn, currencyAr, isActive, createdAt, updatedAt | users → User[], packagePrices → PackagePrice[], orders → Order[]
UserSession L103 | auth | Revocable login | id, userId, revokedAt, createdAt, updatedAt | user → User, refreshTokens → RefreshToken[], challenges → EmailChallenge[]
RefreshToken L120 | auth | Rotating credential digest | id, tokenHash, userId, sessionId, expiresAt, revokedAt, createdAt | user → User, session → UserSession?
EmailChallenge L147 | auth | Email proof or recovery | id, userId, purpose, email, sessionId, codeHash, expiresAt, attempts, sends, windowStart, lastSentAt, failures, failuresSince, createdAt, updatedAt | user → User, session → UserSession?
PhoneOtp L183 | auth | Phone verification | id, phone, purpose, codeHash, expiresAt, attempts, sends, windowStart, lastSentAt, createdAt | —
SignupEmailCode L205 | auth | Pre-account proof | id, email, codeHash, expiresAt, attempts, sends, windowStart, lastSentAt, failures, failuresSince, createdAt, updatedAt | —
SmsDailyCount L228 | auth | SMS quota | day, count | —
Token L236 | auth | One-time credential | id, tokenHash, type, userId, expiresAt, usedAt, createdAt | user → User
Provider L258 | providers | Supplier configuration | id, slug, name, apiBaseUrl, isActive | —
Topup L291 | catalog | Imported player credit SKU | id, parentId, slug, name, imageUrl, tags, providerId, providerSku, providerPrice, providerCurrency, inStock, stockQuantity, needsPlayerId, needsServerId, regionName, regionCode, priceEndsAt, discountPercent, lastSyncedAt, createdAt, updatedAt | parent → Topup?, packages → Topup[], provider → Provider?, packageOffers → PackageOffer[], orderAttempts → OrderAttempt[]
GiftCard L327 | catalog | Imported voucher SKU | id, providerId, providerSku, slug, name, imageUrl, platform, tags, regionCode, regionName, denomination, denominationCurrency, providerPrice, providerCurrency, inStock, stockQuantity, lastSyncedAt, createdAt, updatedAt | provider → Provider, packageOffers → PackageOffer[], orderAttempts → OrderAttempt[]
Region L359 | regions | Game or card territory | id, code, nameEn, nameAr, isActive, createdAt, updatedAt | products → ProductRegion[]
Category L376 | categories | Browse grouping | id, nameEn, nameAr, descriptionEn, descriptionAr | —
CategorySlugRedirect L409 | categories | Historic category address | id, slug, categoryId, createdAt | category → Category
Product L428 | products | Merchandising record | id, kind, categoryId, nameEn, nameAr, descriptionEn, descriptionAr, contentEn, contentAr | category → Category
ProductSlugRedirect L489 | products | Historic product address | id, slug, productId, createdAt | product → Product
ProductTag L502 | products | Discovery label | id, productId, labelEn, labelAr, sortOrder | product → Product
ProductFaq L515 | products | Question and answer | id, productId, questionEn, questionAr, answerEn, answerAr, sortOrder | product → Product
ProductStep L530 | products | Purchase instructions | id, productId, textEn, textAr, sortOrder | product → Product
ProductCheckoutField L552 | products | Required player input | id, productId, kind, labelEn, labelAr, placeholder, required, sortOrder | product → Product
ProductRegion L570 | products | Market variant | id, productId, regionId, isActive, imagePath, sortOrder, createdAt, updatedAt | product → Product, region → Region, packages → ProductPackage[]
ProductPackage L592 | products | Purchasable denomination | id, productRegionId, nameEn, nameAr, isActive, sortOrder, groupId, imagePath, units, bonusUnits, bonusEn, bonusAr, badge, createdAt, updatedAt | productRegion → ProductRegion, group → ProductPackageGroup?, prices → PackagePrice[], offers → PackageOffer[], orders → Order[]
ProductPackageGroup L633 | products | Package presentation group | id, productId, nameEn, nameAr, imagePath, sortOrder | product → Product, packages → ProductPackage[]
PackagePrice L649 | products | Retail amount by zone | id, packageId, zoneId, price, compareAtPrice, discountType, discountValue | package → ProductPackage, zone → Zone
PackageOffer L665 | products | Wholesale item link | id, packageId, topupId, giftCardId, createdAt | package → ProductPackage, topup → Topup?, giftCard → GiftCard?
ContentTemplate L688 | content-templates | Reusable copy | id, kind, name | —
Order L732 | orders | Sale and payment snapshot | id, number, userId, productId, packageId, zoneId, kind, productNameEn, productNameAr, packageNameEn, packageNameAr, regionCode, quantity, unitPrice, totalPrice, currency | user → User, product → Product?, package → ProductPackage?, zone → Zone
OrderAttempt L802 | orders | Individual supplier submission | id, orderId, providerId, topupId, giftCardId, providerSku, itemName, transactionId, providerOrderId, status, price, currency, error, checkedAt, createdAt, updatedAt | order → Order, provider → Provider, topup → Topup?, giftCard → GiftCard?
StoreSetting L837 | settings | Shop controls | id, storeNameEn, storeNameAr, supportEmail, supportPhone, whatsapp, facebookUrl, instagramUrl, tiktokUrl, xUrl, youtubeUrl, telegramUrl, discordUrl, ordersEnabled, autoFulfill, tryNextProvider, maxCostIncreasePct, maxOrderQuantity, defaultMarginPct, testMode, requirePhoneOtp, maintenanceMode, maintenanceMessageEn, maintenanceMessageAr, announcementEn, announcementAr, announcementUrl, updatedAt, homeMetaTitleEn, homeMetaTitleAr, homeMetaDescriptionEn, homeMetaDescriptionAr, storeMetaTitleEn, storeMetaTitleAr, storeMetaDescriptionEn, storeMetaDescriptionAr | —
HomeSlide L891 | home-slides | Promotional artwork | id, imagePath, mobileImagePath, titleEn, titleAr, subtitleEn, subtitleAr, buttonEn, buttonAr, linkUrl, isActive, sortOrder, createdAt, updatedAt | —
ActivityLog L924 | activity | Audit event | id, createdAt, area, action, level, message, actorId, actorName, targetType, targetId, targetLabel, ip, details | actor → User?
CheckoutSession L956 | checkout | Guest payment reconciliation | id, idempotencyKey, name, email, phone, passwordHash, isPhoneVerified, orderDraft, totalPrice, currency, paymentInvoiceId, paymentUrl, paymentAmount, paymentCurrency, paymentCheckedAt, paidAt, orderId, expiresAt, createdAt | —
StorePage L1001 | store-pages | Static information copy | id, key, contentEn, contentAr, metaTitleEn, metaTitleAr, metaDescriptionEn, metaDescriptionAr, createdAt, updatedAt | —
HomeSection L1026 | home-page | Homepage block | id, key, isActive, createdAt, updatedAt | items → HomeSectionItem[]
HomeSectionItem L1038 | home-page | Block membership | id, sectionId, categoryId, productId, sortOrder, createdAt | section → HomeSection, category → Category?, product → Product?
HomeFaq L1059 | home-page | Homepage questions | id, questionEn, questionAr, answerEn, answerAr, isActive, sortOrder, createdAt, updatedAt | —

## 4. HTTP reference

Paths include the mount. See backend/src/app.ts:53–79 and backend/src/routes.ts:29–53. Permission names imply bearer authentication. Public means no bearer required, though codes, credentials, limits or refresh tokens can still apply. See backend/src/middlewares/auth.ts:1 and backend/src/config/roles.ts:1. Source paths in this section are relative to backend/src/modules/. Handler lines anchor parsing and delegated calls. Test references indicate textual matches only.

### activity/activity.routes.ts

Related tests · direct path match not verified

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/activity` | activity:read | The activity log, newest first | inline → activity.list | listActivityQuery | 20

### auth/auth.routes.ts

Related tests · backend/test/auth-hardening.test.ts:2, backend/test/auth-review.test.ts:26, backend/test/auth.test.ts:14, backend/test/checkout.test.ts:336, backend/test/email-ownership.test.ts:4

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`POST /api/v1/auth/register/send-otp` | Public | Sign-up step 1: check the details and email a 6-digit code to the address, plus an SMS code when… | auth.controller.ts:16 sendRegisterOtp → authService.sendRegisterOtp | sendRegisterOtpBody, otpLimiter | 43
`POST /api/v1/auth/register` | Public | Sign-up step 2: the details again with the emailed code (emailCode, required) and the SMS code when… | auth.controller.ts:20 register → authService.register | registerBody, registerLimiter | 56
`POST /api/v1/auth/login` | Public | Log in | auth.controller.ts:24 login → authService.login | loginBody, loginLimiter, loginEmailLimiter | 59
`POST /api/v1/auth/admin/login` | Public | Dashboard log in (staff only) | auth.controller.ts:28 adminLogin → authService.adminLogin | loginBody, loginLimiter, loginEmailLimiter | 68
`POST /api/v1/auth/refresh` | Public | Rotate tokens: the old refresh token stops working, a new pair comes back with full lifetimes  | auth.controller.ts:32 refresh → authService.refresh | refreshTokenBody | 79
`POST /api/v1/auth/logout` | Public | Log out this device: its refresh token and its access tokens stop working at once | auth.controller.ts:36 logout → authService.logout | refreshTokenBody | 89
`POST /api/v1/auth/logout-all` | JWT | Log out every device of the account (access tokens included) | auth.controller.ts:41 logoutAll → authService.revokeAllSessions | — | 99
`POST /api/v1/auth/forgot-password` | Public | Email a reset link | auth.controller.ts:46 forgotPassword → authService.forgotPassword | forgotPasswordBody, emailLimiter | 109
`POST /api/v1/auth/reset-password` | Public | Set a new password from the emailed link. Proves the email: marks it verified and ends every session | auth.controller.ts:52 resetPassword → authService.resetPassword | resetPasswordBody | 120
`POST /api/v1/auth/email/send-code` | JWT | Email a 6-digit code to verify the signed-in account email (10 min, 5 tries, one use; a new one… | auth.controller.ts:58 sendEmailCode → authService.sendVerificationCode | sendEmailCodeBody, emailCodeLimiter | 134
`POST /api/v1/auth/email/verify` | JWT | Verify the email with the code (same session that asked). Every other session of the account is… | auth.controller.ts:62 verifyEmail → authService.verifyEmail | verifyEmailBody, codeCheckLimiter | 145
`POST /api/v1/auth/recover/send-code` | Public | Email a recovery code if the account exists. Always 204, whether it exists or not | auth.controller.ts:66 sendRecoveryCode → authService.sendRecoveryCode | sendRecoveryCodeBody, emailCodeLimiter | 157
`POST /api/v1/auth/recover/verify` | Public | The recovery code and a new password: the email owner takes the account (every other session ends,… | auth.controller.ts:72 recoverAccount → authService.recoverAccount | recoverAccountBody, codeCheckLimiter | 168

### avatars/avatars.routes.ts

Related tests · backend/test/input-security.test.ts:13

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/avatars` | settings:read | The avatars customers can pick, in order, with how many customers use each | inline → avatars.list | listAvatarsQuery | 21
`POST /api/v1/avatars` | settings:write | Add an avatar | inline → avatars.create | createAvatarBody | 34
`PUT /api/v1/avatars/sort` | settings:write | Set the avatars order | inline → avatars.sort | sortAvatarsBody | 46
`PATCH /api/v1/avatars/:id` | settings:write | Change an avatar picture, or turn it on or off | inline → avatars.update | idParams, updateAvatarBody | 60
`DELETE /api/v1/avatars/:id` | settings:write | Delete an avatar (customers using it go back to no avatar) | inline → avatars.remove | idParams | 73

### catalog/catalog.routes.ts

Related tests · direct path match not verified

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/topups` | providers:read | listTopups | catalog.controller.ts:13 listTopups → catalogService.listTopups | listTopupsQuery | 32
`GET /api/v1/topups/games` | providers:read | listGames | catalog.controller.ts:25 listGames → catalogService.listGames | listGroupsQuery | 42
`GET /api/v1/topups/regions` | providers:read | listTopupRegions | catalog.controller.ts:21 listTopupRegions → catalogService.listTopupRegions | listTopupRegionsQuery | 52
`GET /api/v1/gift-cards` | providers:read | listGiftCards | catalog.controller.ts:17 listGiftCards → catalogService.listGiftCards | listGiftCardsQuery | 62
`GET /api/v1/gift-cards/brands` | providers:read | listBrands | catalog.controller.ts:33 listBrands → catalogService.listBrands | listGroupsQuery | 72
`GET /api/v1/gift-cards/regions` | providers:read | listRegions | catalog.controller.ts:29 listRegions → catalogService.listRegions | listRegionsQuery | 82
`GET /api/v1/compare` | providers:read | Search every provider at once and group the same product, to compare prices and stock | catalog.controller.ts:37 compare → compareOffers | compareQuery | 92

### categories/categories.routes.ts

Related tests · backend/test/localized.test.ts:56

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/categories` | catalog:read | List categories | categories.controller.ts:11 list → categoriesService.list | listCategoriesQuery | 26
`POST /api/v1/categories` | catalog:write | Create a category | categories.controller.ts:19 create → categoriesService.create | createCategoryBody | 37
`PUT /api/v1/categories/sort` | catalog:write | Save the order of the categories | categories.controller.ts:28 sort → categoriesService.sort | sortCategoriesBody | 49
`GET /api/v1/categories/:id` | catalog:read | Get a category | categories.controller.ts:15 getById → categoriesService.getById | idParams | 59
`PATCH /api/v1/categories/:id` | catalog:write | Update a category | categories.controller.ts:23 update → categoriesService.update | idParams, updateCategoryBody | 70
`DELETE /api/v1/categories/:id` | catalog:write | Delete a category | categories.controller.ts:33 remove → categoriesService.remove | idParams | 81

### checkout/checkout.routes.ts

Related tests · backend/test/checkout.test.ts:82, backend/test/permissions.test.ts:44

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`POST /api/v1/checkout` | Public | Checkout for a new customer: account details + the order in one request, header Idempotency-Key… | inline → checkout.checkout | idempotencyHeader, checkoutBody, localized, authLimiter, orderLimiter, registerLimiter | 26

### content-templates/content-templates.routes.ts

Related tests · direct path match not verified

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/content-templates` | catalog:read | List saved FAQ and step templates | content-templates.controller.ts:6 list → templatesService.list | listTemplatesQuery | 21
`POST /api/v1/content-templates` | catalog:write | Save a FAQ or step list as a template | content-templates.controller.ts:10 create → templatesService.create | createTemplateBody | 32
`DELETE /api/v1/content-templates/:id` | catalog:write | Delete a template (products that used it keep their copy) | content-templates.controller.ts:14 remove → templatesService.remove | idParams | 43

### exchange-rates/exchange-rates.routes.ts

Related tests · direct path match not verified

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/exchange-rates` | providers:read | Market rates per 1 USD (cached, refreshed daily at the source) | exchange-rates.controller.ts:4 get → exchangeRatesService.getRates | — | 17

### health/health.routes.ts

Related tests · direct path match not verified

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /health` | Public | Liveness | inline → probe | — | 7
`GET /health/ready` | Public | Database readiness | inline → probe | — | 12

### home-page/home-page.routes.ts

Related tests · direct path match not verified

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/home-page` | settings:read | The home page manager: each section (categories, top-ups, popular, gift cards) with its picks, the… | inline → home.get | — | 28
`PUT /api/v1/home-page/sections/:key` | settings:write | Save a section: its picks in order (category ids, or product ids: top-ups only, gift cards only, or… | inline → home.saveSection | sectionParams, saveSectionBody | 42
`PUT /api/v1/home-page/seo` | settings:write | home.saveSeo | inline → home.saveSeo | homeSeoBody | 54
`POST /api/v1/home-page/faqs` | settings:write | Add a question | inline → home.createFaq | createFaqBody | 67
`PUT /api/v1/home-page/faqs/sort` | settings:write | Reorder the questions | inline → home.sortFaqs | sortFaqsBody | 79
`PATCH /api/v1/home-page/faqs/:id` | settings:write | Update a question | inline → home.updateFaq | idParams, updateFaqBody | 92
`DELETE /api/v1/home-page/faqs/:id` | settings:write | Delete a question | inline → home.removeFaq | idParams | 105

### home-slides/home-slides.routes.ts

Related tests · direct path match not verified

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/home-slides` | settings:read | The store home page slides, in order | inline → slides.list | — | 20
`POST /api/v1/home-slides` | settings:write | Add a slide | inline → slides.create | createSlideBody | 33
`PUT /api/v1/home-slides/sort` | settings:write | Set the slides order | inline → slides.sort | sortSlidesBody | 45
`PATCH /api/v1/home-slides/:id` | settings:write | Change a slide | inline → slides.update | idParams, updateSlideBody | 58
`DELETE /api/v1/home-slides/:id` | settings:write | Delete a slide | inline → slides.remove | idParams | 71

### orders/orders.routes.ts

Related tests · backend/test/checkout.test.ts:199, backend/test/code-vault.test.ts:103, backend/test/email-ownership.test.ts:238, backend/test/foxreload-test-mode.test.ts:29, backend/test/fulfillment.test.ts:3

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`POST /api/v1/orders/verify-player` | Optional JWT | Check a player ID with the providers: {valid: true/false/null, playerName, message, supported} | orders.controller.ts:47 verifyPlayer → ordersService.verifyPlayer | verifyPlayerBody, providerLookupLimiter, providerLookupHourlyLimiter | 37
`GET /api/v1/orders/servers` | Optional JWT | Servers to pick from for a package; send listId with the order | orders.controller.ts:50 servers → ordersService.servers | serversQuery, providerLookupLimiter, providerLookupHourlyLimiter | 52
`POST /api/v1/orders` | JWT | Checkout for a signed-in customer: place an order (waits for payment) for the account in the token,… | orders.controller.ts:23 place → ordersService.place | optionalIdempotencyKey, placeOrderBody, localized, orderLimiter | 71
`GET /api/v1/orders/me` | JWT | My orders | orders.controller.ts:31 listMine → ordersService.listMine | myOrdersQuery, localized | 74
`GET /api/v1/orders/me/:id` | JWT | One of my orders | orders.controller.ts:34 getMine → ordersService.getMine | localized | 84
`POST /api/v1/orders/me/:id/cancel` | JWT | Cancel one of my unpaid orders | orders.controller.ts:41 cancelMine → ordersService.cancelMine | localized | 94
`POST /api/v1/orders/me/:id/steam-invite` | JWT | A new Steam invite link for my order that waits for one (waitingFor NEW_INVITE) | orders.controller.ts sendSteamInvite → ordersService.sendSteamInvite | steamInviteBody, localized, orderLimiter | 162
`POST /api/v1/orders/me/:id/pay` | JWT | The payment link for one of my unpaid orders (made now if placing the order could not get one) | orders.controller.ts:37 payLink → paymentsService.payLink | localized, orderLimiter | 104
`GET /api/v1/orders` | orders:read | List orders | orders.controller.ts:59 list → ordersService.list | listOrdersQuery | 109
`POST /api/v1/orders/admin` | orders:write | Staff: place an order for your own account in a chosen country (to test buying) | orders.controller.ts:55 adminPlace → ordersService.place | adminPlaceOrderBody, orderLimiter | 120
`GET /api/v1/orders/:id` | orders:read | Order with provider attempts | orders.controller.ts:62 getById → ordersService.getById | — | 130
`POST /api/v1/orders/:id/mark-paid` | orders:write | Mark as paid (payment confirmed outside); it then goes to the providers | orders.controller.ts:65 markPaid → ordersService.adminMarkPaid | markPaidBody | 136
`POST /api/v1/orders/:id/fulfill` | orders:write | Send a paid order to the providers now (when auto fulfil is off) | orders.controller.ts:68 fulfillNow → ordersService.fulfillNow | — | 139
`POST /api/v1/orders/:id/retry` | orders:write | Try a failed order again | orders.controller.ts:71 retry → ordersService.retry | — | 142
`POST /api/v1/orders/:id/refresh` | orders:write | Ask the providers about running orders now | orders.controller.ts:74 refresh → ordersService.refresh | — | 145
`POST /api/v1/orders/:id/cancel` | orders:write | Cancel (nothing bought yet) | orders.controller.ts:77 cancel → ordersService.cancel | reasonBody | 148
`POST /api/v1/orders/:id/refund` | orders:write | Record that the customer was refunded | orders.controller.ts:80 refund → ordersService.refund | reasonBody | 151
`PATCH /api/v1/orders/:id/note` | orders:write | Admin note | orders.controller.ts:83 setNote → ordersService.setNote | noteBody | 162
`POST /api/v1/orders/:id/attempts/:attemptId/mark-failed` | orders:write | A provider order with no answer never went through: the next provider may be tried | orders.controller.ts:86 markAttemptFailed → ordersService.markAttemptFailed | attemptParams | 172

### overview/overview.routes.ts

Related tests · direct path match not verified

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/overview` | overview:read | overview.get | inline → overview.get | — | 17

### payments/payments.routes.ts

Related tests · backend/test/checkout.test.ts:40, backend/test/email-ownership.test.ts:16, backend/test/payments.test.ts:4

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`POST /api/v1/payments/cashly/webhook` | Signature | confirmPayment | inline → confirmPayment | JSON | 15

### products/products.routes.ts

Related tests · backend/test/foxreload-test-mode.test.ts:27, backend/test/input-security.test.ts:12, backend/test/localized.test.ts:59

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/products` | catalog:read | List products | products.controller.ts:6 list → productsService.list | listProductsQuery | 34
`POST /api/v1/products` | catalog:write | Create a product (its regions and packages are added afterwards) | products.controller.ts:14 create → productsService.create | createProductBody | 45
`GET /api/v1/products/:id` | catalog:read | Get a product | products.controller.ts:10 getById → productsService.getById | idParams | 48
`PATCH /api/v1/products/:id` | catalog:write | Update a product | products.controller.ts:18 update → productsService.update | idParams, updateProductBody | 59
`DELETE /api/v1/products/:id` | catalog:write | Delete a product | products.controller.ts:23 remove → productsService.remove | idParams | 70
`GET /api/v1/products/:id/packages` | catalog:read | getTree | packages.controller.ts:16 getTree → packagesService.getTree | productParams | 85
`GET /api/v1/products/:id/offers` | catalog:read | searchOffers | packages.controller.ts:20 searchOffers → packagesService.searchOffers | productParams, offerSearchQuery | 96
`PUT /api/v1/products/:id/groups` | catalog:write | saveGroups | packages.controller.ts:65 saveGroups → packagesService.saveGroups | productParams, saveGroupsBody | 108
`POST /api/v1/products/:id/regions` | catalog:write | Add a region to the product | packages.controller.ts:25 addRegion → packagesService.addRegion | productParams, addRegionBody | 120
`PUT /api/v1/products/:id/regions/sort` | catalog:write | sortRegions | packages.controller.ts:42 sortRegions → packagesService.sortRegions | productParams, sortBody | 132
`PATCH /api/v1/products/:id/regions/:linkId` | catalog:write | Turn a product region on or off | packages.controller.ts:30 updateRegion → packagesService.updateRegion | productRegionParams, updateRegionBody | 144
`DELETE /api/v1/products/:id/regions/:linkId` | catalog:write | Remove a region and its packages from the product | packages.controller.ts:36 removeRegion → packagesService.removeRegion | productRegionParams | 155
`POST /api/v1/products/:id/regions/:linkId/packages` | catalog:write | Add a package to a product region | packages.controller.ts:48 createPackage → packagesService.createPackage | productRegionParams, createPackageBody | 167
`PUT /api/v1/products/:id/regions/:linkId/packages/sort` | catalog:write | sortPackages | packages.controller.ts:71 sortPackages → packagesService.sortPackages | productRegionParams, sortBody | 179
`PATCH /api/v1/products/:id/packages/:packageId` | catalog:write | Update a package (prices and provider items, when sent, replace the lists) | packages.controller.ts:53 updatePackage → packagesService.updatePackage | packageParams, updatePackageBody | 191
`DELETE /api/v1/products/:id/packages/:packageId` | catalog:write | Delete a package | packages.controller.ts:59 removePackage → packagesService.removePackage | packageParams | 202

### providers/providers.routes.ts

Related tests · backend/test/checkout.test.ts:4, backend/test/foxreload-test-mode.test.ts:3, backend/test/fulfillment.test.ts:2, backend/test/gamesdrop-test-mode.test.ts:3, backend/test/pricing.test.ts:2

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/providers` | providers:read | List providers with sync status | providers.controller.ts:6 list → providersService.list | — | 14
`GET /api/v1/providers/:id` | providers:read | Get a provider | providers.controller.ts:10 getById → providersService.getById | idParams | 17
`PATCH /api/v1/providers/:id` | providers:write | update | providers.controller.ts:14 update → providersService.update | idParams, updateProviderBody | 28
`GET /api/v1/providers/:id/balance` | providers:read | Our live account balance at the provider | providers.controller.ts:19 balance → providersService.getBalance | idParams | 38
`POST /api/v1/providers/:id/sync` | providers:write | sync | providers.controller.ts:23 sync → providersService.startSync | idParams | 49

### payments/payment-providers.routes.ts

Related tests · backend/test/just2pay.test.ts. How card payments work: [JUST2PAY.md](JUST2PAY.md)

Request | Purpose
---|---
`POST /api/v1/webhooks/just2pay` | Just2Pay's signed events (just2pay.webhook.ts)
`GET /api/v1/payment-providers` | Whether Cashly and Just2Pay are set up, switched on and answering (never a key)
`POST /api/v1/payment-providers/just2pay/test` | Does the key work, and what can be paid with (card, wallet, InstaPay)
`GET /api/v1/payment-providers/payments` | Card payments, newest first (status, issues)
`POST /api/v1/payment-providers/payments/:id/check` | Ask Just2Pay about one payment now

### regions/regions.routes.ts

Related tests · direct path match not verified

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/regions` | catalog:read | List regions | regions.controller.ts:6 list → regionsService.list | listRegionsQuery | 14
`POST /api/v1/regions` | catalog:write | Create a region | regions.controller.ts:14 create → regionsService.create | createRegionBody | 25
`GET /api/v1/regions/:id` | catalog:read | Get a region | regions.controller.ts:10 getById → regionsService.getById | idParams | 28
`PATCH /api/v1/regions/:id` | catalog:write | Update a region | regions.controller.ts:18 update → regionsService.update | idParams, updateRegionBody | 39
`DELETE /api/v1/regions/:id` | catalog:write | Delete a region | regions.controller.ts:23 remove → regionsService.remove | idParams | 50

### settings/settings.routes.ts

Related tests · backend/test/localized.test.ts:61, backend/test/permissions.test.ts:49, backend/test/rate-limits.test.ts:14

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/settings/public` | Public | Store name, support and social links, maintenance (for the store front) | settings.controller.ts:9 getPublic → settingsService.getPublic | localized | 18
`GET /api/v1/settings` | settings:read | All store settings | settings.controller.ts:5 get → settingsService.get | — | 21
`PUT /api/v1/settings` | settings:write | Change store settings (only the fields sent) | settings.controller.ts:13 update → settingsService.update | updateSettingsBody | 31

### steam-games/steam-games.routes.ts

Related tests · backend/test/steam-gifts.test.ts

Request | Purpose
---|---
`GET /api/v1/steam-games` | GalaxyLink's Steam games by name or AppID, with each edition's cost now
`GET /api/v1/steam-games/ready` | The next 20 games with written texts that are not added yet (ready-games.ts, games/)
`POST /api/v1/steam-games` | Add a game as a hidden product: pictures, texts, editions, prices
`POST /api/v1/steam-games/refresh` | Prices and stock of the added games now
`GET /api/v1/steam-games/added` | The games in the store, with each edition's price, cost and profit
`GET /api/v1/steam-games/:id/editions` | One added game, and the supplier's editions it does not sell yet
`PUT /api/v1/steam-games/:id/editions` | Set the profit, discount and visibility of editions; the price follows the cost
`POST /api/v1/steam-games/:id/editions` | Sell more editions of an added game

### store-pages/store-pages.routes.ts

Related tests · backend/test/input-security.test.ts:4

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/store-pages` | settings:read | The store text pages (about, terms, privacy, refund, delivery, contact) and whether each has text | inline → pages.list | — | 20
`GET /api/v1/store-pages/:key` | settings:read | One page to edit: its HTML in both languages and its search-engine title and description | inline → pages.get | pageKeyParams | 32
`PUT /api/v1/store-pages/:key` | settings:write | Save a page. The HTML is cleaned to safe tags; empty text clears a field | inline → pages.save | pageKeyParams, savePageBody | 45

### store/store.routes.ts

Related tests · backend/test/input-security.test.ts:4, backend/test/localized.test.ts:54, backend/test/permissions.test.ts:44

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/store/zones` | Public | Countries the store sells in | inline → store.zones | — | 31
`GET /api/v1/store/home` | Public | Home page: slides, categories, featured products and category rows, priced in the zone | inline → store.home | zoneQuery | 42
`GET /api/v1/store/categories` | Public | Categories that have products | inline → store.categories | — | 47
`GET /api/v1/store/categories/:slug` | Public | A category (with its SEO texts) and its products a page at a time, top-ups or gift cards only… | inline → store.category | slugParams, categoryQuery | 60
`GET /api/v1/store/shop` | Public | The store page: offers, best sellers and newest products, priced in the zone, and its SEO texts | inline → store.shop | zoneQuery | 71
`GET /api/v1/store/products` | Public | Every product, a page at a time: search by name (q), top-ups or gift cards only (kind), priced in… | inline → store.products | productsQuery | 83
`GET /api/v1/store/games` | Public | The Steam games page above its list: deals, best sellers, series and tags | inline → store.games | gamesQuery
`GET /api/v1/store/products/:slug` | Public | A product page: its regions and packages priced in the zone; {redirect: slug} for an old slug | inline → store.product | slugParams, zoneQuery | 95
`GET /api/v1/store/pages/:key` | Public | A store text page (about, terms, privacy, refund, delivery, contact): HTML in both languages and… | inline → publicPage | pageKeyParams | 107
`GET /api/v1/store/avatars` | Public | The avatars a customer can pick for their account | inline → activeAvatars | — | 117
`GET /api/v1/store/sitemap` | Public | For sitemap.xml: every live product and category (slug) and published page (key), with when each… | inline → store.sitemap | — | 128

### uploads/uploads.routes.ts

Related tests · backend/test/input-security.test.ts:3

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`POST /api/v1/uploads/images/:folder` | catalog:write | Upload an image (multipart, field "file": JPEG, PNG or WebP, 2 MB max). Returns its path and URL | inline → saveImage | folderParams, singleImage | 48

### users/users.routes.ts

Related tests · backend/test/auth-hardening.test.ts:102, backend/test/auth-review.test.ts:131, backend/test/auth.test.ts:95, backend/test/checkout.test.ts:83, backend/test/email-ownership.test.ts:67

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/users/me` | JWT | Get my profile | users.controller.ts:14 getMe → usersService.getMe | — | 22
`PATCH /api/v1/users/me` | JWT | Update my profile | users.controller.ts:18 updateMe → usersService.updateMe | updateMeBody | 32
`POST /api/v1/users/me/password` | JWT | Change my password | users.controller.ts:22 changePassword → usersService.changePassword | changePasswordBody, loginLimiter | 44
`GET /api/v1/users` | users:read | List users | users.controller.ts:30 list → usersService.list | listUsersQuery | 48
`POST /api/v1/users` | users:write | Create a user | users.controller.ts:38 create → usersService.create | createUserBody | 59
`GET /api/v1/users/:id` | users:read | Get a user | users.controller.ts:34 getById → usersService.getById | idParams | 62
`GET /api/v1/users/:id/summary` | users:read | summary | users.controller.ts:52 summary → usersService.summary | idParams | 72
`PATCH /api/v1/users/:id` | users:write | Update a user | users.controller.ts:42 update → usersService.update | idParams, updateUserBody | 83
`DELETE /api/v1/users/:id` | users:write | Delete a user | users.controller.ts:47 remove → usersService.remove | idParams | 94

### zones/zones.routes.ts

Related tests · backend/test/localized.test.ts:54

Request | Access | Purpose | Handler → operation | Validation / middleware | Route line
---|---|---|---|---|---
`GET /api/v1/zones` | zones:read | List zones | zones.controller.ts:6 list → zonesService.list | listZonesQuery | 14
`POST /api/v1/zones` | zones:write | Create a zone | zones.controller.ts:14 create → zonesService.create | createZoneBody | 25
`GET /api/v1/zones/:id` | zones:read | Get a zone | zones.controller.ts:10 getById → zonesService.getById | idParams | 28
`PATCH /api/v1/zones/:id` | zones:write | Update a zone | zones.controller.ts:18 update → zonesService.update | idParams, updateZoneBody | 39
`DELETE /api/v1/zones/:id` | zones:write | Delete a zone (only without customers) | zones.controller.ts:23 remove → zonesService.remove | idParams | 50

### Test suite index

Paths are relative to backend/test/. Test execution and completeness are not verified.

- auth-hardening.test.ts:36 · 5 literal test declarations
- auth-review.test.ts:38 · 7 literal test declarations
- auth.test.ts:22 · 19 literal test declarations
- checkout.test.ts:113 · combined and signed-in purchase tests including supplier eligibility
- code-vault.test.ts:20 · 13 literal test declarations
- email-ownership.test.ts:83 · 19 literal test declarations
- foxreload-test-mode.test.ts:61 · 7 literal test declarations
- fulfillment.test.ts:77 · 21 literal test declarations
- gamesdrop-test-mode.test.ts:73 · 8 literal test declarations
- infra.test.ts:5 · 4 literal test declarations
- input-security.test.ts:10 · 23 literal test declarations
- localized.test.ts:51 · 6 literal test declarations
- mailer.test.ts:6 · 2 literal test declarations
- payments.test.ts:105 · 42 literal test declarations
- permissions.test.ts:79 · 2 literal test declarations
- pricing.test.ts:47 · 17 literal test declarations
- rate-limits.test.ts:20 · 4 literal test declarations
- registration.test.ts:39 · 9 literal test declarations
- schemas.test.ts:1 · 1 literal test declarations
- sessions.test.ts:38 · 22 literal test declarations
- signup-code.test.ts:45 · 7 literal test declarations

## 5. End-to-end flows

Backend paths here start in `backend/src/modules/`. S starts in `frontend-store/src/` and R in `frontend-store/src/app/[locale]/(store)/`. A starts in `frontend/src/`.

### A. Purchase and delivery

1. R/page.tsx:47 reads getStoreHome. R/shop/page.tsx:68 searches with getStoreProducts. R/products/[slug]/page.tsx:56 requests getStoreProduct and settings together. See S/lib/api/product.api.ts:10–17 and store/store.routes.ts:42–96.
2. R/products/[slug]/_components/product-view.tsx:69–103 keeps region, denomination, quantity and account state. PackageOptions lives at S/components/features/product/package-options.tsx:690. The account-fields.tsx sibling:58–69 uses useServers and useVerifyPlayer. orders/orders.service.ts:491–562 returns a tri-state check and provider-specific server list. saveDraft persists the choice (S/lib/purchase/draft.ts:20–60).
3. R/checkout/page.tsx:33–34 reloads product and settings. R/checkout/_components/checkout-view.tsx:47–55,89–99,197–205 offers registration or login and invokes usePlaceOrder for a user. S/lib/services/order.service.ts:31–46 sends the idempotency key and handles pay-link requests. S/hooks/use-orders.ts:62–81 redirects to payment or the view opens the order if no URL. orders/orders.controller.ts:23–29 uses the authenticated ID and optional idempotency key. orders/orders.service.ts:202–254,303–375 validates availability, quantity, zone price, checkout fields and server source, snapshots the purchase and handles replay.
4. **Separate combined API.** S/hooks/use-orders.ts:46–55 and S/lib/services/checkout.service.ts:18 expose POST /checkout. checkout/checkout.routes.ts:26–34 requires a key. checkout/checkout.service.ts:95–164 checks identity, Egyptian zone, payment availability and codes, creates user and order and consumes codes transactionally, then starts a session. Replay checks credentials at lines 166–190. READY, PAID and UNAVAILABLE distinguish redirect, test completion and retry (lines 50–86). A distinct CheckoutSession reconciliation path remains at lines 202–316.
5. payments/payments.service.ts:44–122 builds a payment page and supports owner retry. payments/cashly.ts:120–166 creates the page and fetches payment state. The browser return is for navigation. payments/payments.routes.ts:15–53 validates raw signature and parses the event via payments/cashly.ts:185–221. confirmPayment and verifyPayment check mode when supplied, paid status, merchant reference or invoice, minimum piasters and stated currencies. A conditional transition handles concurrent notifications. Duplicate and missed payments have separate handling. checkUnpaidInvoices supplies a second path (payments/payments.service.ts:184–225,267–343,375–421).
6. Auto-fulfilment or sandbox wakes the worker (payments/payments.service.ts:335). Staff can release a paid order (orders/orders.service.ts:723). orders/orders.fulfillment.ts:105–157,224–285 checks work due, outstanding quantities, server affinity, modes, previous failures since retry and balance. It records UNKNOWN **before** calling placeOrder. Definite failures may move to the next offer if tryNextProvider permits. UNKNOWN stops further purchases pending reconciliation. PROCESSING counts as in flight. Partial delivery with no outstanding attempt can end FAILED (lines 302–390). costOf and complete finish accounting at lines 396–409.
7. R/orders/[id]/_components/order-view.tsx:36–46 clears the draft and polls with useMyOrder (S/hooks/use-orders.ts:111). orders/orders.service.ts:399–426 serves personal history and detail. customerView at lines 46–76 exposes codes for completed, failed or refunded orders and payment URLs only while pending.

### Steam games (gifts)

Products of kind STEAM_GAME are bought from GalaxyLink as Steam gifts, for accounts in Egypt (Steam region TR there).

1. **Adding.** Dashboard → Steam games → Add a game. Steam games have their own section (list, add page, edit page) and are left out of the Products list. The game becomes a hidden product; its pictures go to that environment's own storage and its texts come from the code (steam-games/ready-games.ts and games/, or a plain text for other games), so a game is added the same way on every environment. Its editions are `topups` rows with the SKU `steam:<region>:<AppID>:<packageId>`, left out of the normal catalogue sync.
2. **Price.** `PackagePrice.autoPrice` keeps the price at the cost plus the owner's fixed profits (products/auto-price.ts), after every refresh (30 minutes, with the provider sync turned on). While Steam has a sale, `Topup.discountPercent` keeps how much it takes off and `compareAtPrice` is what the edition would sell for without it, with the same profits; it goes with the sale. Our own discount is taken from the price, not from that one.
   **Tags.** A new game gets the written tags and then Steam's own, in our words (steam-games.tags.ts): the same words on every game, for filters and similar games.
   **Store page.** `/gift-games` reads `GET /store/games?top=` (biggest discounts, best sellers in the order of the Steam AppIDs in `top`, series, tags) and `GET /store/products` with `tags` (a game must have every one) and `series`. A series is found by the start of the game's English name (store/store.series.ts) and shows once two of its games are visible, each with its page `/gift-games/series/:slug`.
3. **Buying.** The checkout field STEAM_INVITE is a quick invite link. One gift per order, never a double, no first-purchase discount.
4. **Delivery.** The order stays PROCESSING with `Order.waitingFor`: ACCEPT_GIFT (sent, the customer accepts it in Steam) or NEW_INVITE (the link did not work and nothing is held by the supplier: the customer sends another, or staff cancel). Each step sends an email.
5. **Outside Production** gifts are only simulated: sent after 15 seconds, accepted after 90. A link ending in `/BADLINK` asks for a new one. GalaxyLink itself has no test mode.

### B. Pricing

products/packages.service.ts:83–134 normalizes both catalog types with toUsd. exchange-rates/exchange-rates.service.ts:6–15,30–52,76–88 fetches USD-base rates, caches in memory, refreshes stale data in the background and bounds cold-start waiting. getTree uses the lowest usable normalized quote for a preview. **EGP gross profit = configured EGP retail price − round(USD cost × EGP per USD, 2)**, with conversion rounded to cents before subtraction. Margin percentage divides profit by positive retail price. Missing conversion can leave profit unknown (products/packages.service.ts:229–231,344–358). updatePackage replaces submitted prices and offer links (lines 538–557). The charged total is zone unit price times quantity (orders/orders.service.ts:208–209,249–254). adminView converts recorded costUsd using the available rate at read time (lines 90–101,633–636).

### C. Supplier selection

providers/adapters/index.ts:9–19 resolves by slug. providers/adapters/utils.ts:32–119 and orders.ts:6–45 in that folder provide throttling, JSON transport, result normalization and price checks. orders/orders.offers.ts:43–63 loads linked rows and rates concurrently, rejects out-of-stock, inactive and unpriced offers, requires a configured adapter with placeOrder and sorts by USD cost. Placement and the worker share eligibleOffers for mode and server checks. The worker also checks prior attempts and balance (§5A and §9).

| Adapter in providers/adapters | Purchase and follow-up | Mode |
|---|---|---|
| galaxylink.ts:217,363–416 | Checks live price and stock, guards increases, places then checks | noTestMode |
| foxreload.ts:60,134,330–357,434 | placeOrder chooses mock purchasing for tests, checkOrder tracks results | FOXRELOAD_TEST_MODE controls testOnly() and rejects live input when restricted |
| gamesdrop.ts:48,178,386–415,468 | Gets a quote for the selected offer, then orders and checks | GAMESDROP_TEST_MODE controls testOnly(). Test purchases substitute offer 999 |

See backend/src/config/env.ts:198–210,265–271 for credential and sandbox checks. Supplier test mode does not imply offline catalog, balance or player lookups (docs/COOLIFY_DEPLOYMENT.md:588–599).

### D. Identity

auth/auth.routes.ts:31–68 applies limits and separates staff login. sendRegisterOtp sends an email code despite its name. register validates it and consumes it alongside account creation. SMS depends on settings (auth/auth.service.ts:107–175, auth/signup-codes.service.ts:30,104,131). verifyCredentials uses a dummy hash for a missing account (auth/auth.service.ts:180–206). startSession, tokenPolicy and sessionIsValid govern token lifetimes and revocation (auth/sessions.service.ts:23–111). refresh looks up a digest, conditionally rotates, distinguishes parallel use from suspicious reuse and can revoke all sessions. logout ends the device session (auth/auth.service.ts:231–307). authenticate and authorize apply session and permission checks (backend/src/middlewares/auth.ts:47–67, backend/src/config/roles.ts:1).

forgotPassword sends a link in the background. resetPassword consumes proof and ends sessions. Signed-in verification and code recovery have separate entry points (auth/auth.service.ts:350–409,444–464, auth/email-codes.service.ts:48,120, docs/AUTH_AND_CHECKOUT_API.md:85–120).

### E. Images

uploads/uploads.routes.ts:37–48 gates multipart writes. uploads/uploads.service.ts:37–78 detects JPEG, PNG or WebP bytes, assigns a UUID and stores `/uploads/[prefix/]folder/uuid.ext`. The key omits the leading uploads segment. Local disk uses the upload root. uploadUrl uses the stored key under the public R2 origin or the local public URL. isUploadPath accepts unprefixed paths for shared production reads and the configured prefix for new uploads. isOwnUpload requires exact prefix equality including absence. removeUpload requires both tests before deletion (lines 89–124). With a distinct Dev prefix, unprefixed Production images therefore survive Dev cleanup. This application check depends on correct configuration and does not establish bucket IAM isolation.

### F. Dashboard

A/app/[locale]/(dashboard)/products/_components/products-page.tsx:22–24 reads products and categories. products/add-edit-products/[[...slugs]]/page.tsx:33–35 under that dashboard reads product and package tree. Staff compare imported items, attach region offers, set prices and group or sort packages (catalog/catalog.routes.ts:32–92, products/products.routes.ts:85–202). providers/providers.service.ts:64–114 lists, edits, checks balances and starts sync. settings/settings.routes.ts:18–31 separates public reads and staff configuration. home-page/home-page.routes.ts:28–105, home-slides/home-slides.routes.ts:20–58 and store-pages/store-pages.routes.ts:20–45 cover picks, SEO, FAQs, slides and bilingual HTML. backend/src/routes.ts:28–31 installs activity logging.


## 6. Frontends

Both apps use locale-aware App Router trees. See each app’s src/i18n/routing.ts:1–5, src/i18n/request.ts:1 and messages/ar.json:1 and messages/en.json:1. Files below are relative to each app’s src/. Route groups are removed from the displayed pattern. Locale prefix behavior follows routing.ts. The public API resources in §4 under /store are data sources. For example, home renders at the locale root, shop consumes products and information keys map to individual pages (§5A and frontend-store/src/app/[locale]/(store)/(info-pages)/_components/info-page.tsx:56).

Store reads go through lib/api, actions through services and hooks. lib/connection/api-client.ts:68–119 attaches server context, applies timeouts, limits caching to public reads and normalizes empty, network and API results. lib/auth/tokens.ts:21 controls secure cookies. Use localized errors and toast feedback for success and failure (frontend-store/CLAUDE.md:10–23 and brief). See §9 for read feedback. Body and heading fonts are Noto Kufi Arabic and Changa (lib/fonts/index.ts:8–11).

Dashboard reads use catchError and API helpers. Writes use schema-checked adminAction, component-owned mutation hooks, Sonner and navigation or refresh. Read the session without rotating tokens in Server Components (frontend/AGENTS.md:12–60, frontend/src/lib/auth/session.ts:14–26, frontend/src/lib/connection/admin-action.ts:32, frontend/src/lib/connection/api-client.ts:129).

### frontend-store

Pattern | Entry | Local imports and rendered components
---|---|---
`/[locale]/forgot-password` | app/[locale]/(store)/(auth)/forgot-password/page.tsx:1 | Metadata, getTranslations, AuthShell, Link, ForgotForm
`/[locale]/login` | app/[locale]/(store)/(auth)/login/page.tsx:1 | Metadata, getTranslations, AuthShell, LoginForm
`/[locale]/register` | app/[locale]/(store)/(auth)/register/page.tsx:1 | Metadata, getTranslations, AuthShell, RegisterForm
`/[locale]/reset-password` | app/[locale]/(store)/(auth)/reset-password/page.tsx:1 | Metadata, getTranslations, AuthShell, ResetForm
`/[locale]/about` | app/[locale]/(store)/(info-pages)/about/page.tsx:1 | InfoPage
`/[locale]/contact` | app/[locale]/(store)/(info-pages)/contact/page.tsx:1 | ContactPage
`/[locale]/delivery` | app/[locale]/(store)/(info-pages)/delivery/page.tsx:1 | InfoPage
`/[locale]/privacy` | app/[locale]/(store)/(info-pages)/privacy/page.tsx:1 | InfoPage
`/[locale]/refund` | app/[locale]/(store)/(info-pages)/refund/page.tsx:1 | InfoPage
`/[locale]/terms` | app/[locale]/(store)/(info-pages)/terms/page.tsx:1 | InfoPage
`/[locale]/account` | app/[locale]/(store)/account/page.tsx:1 | AccountView, Metadata, getTranslations, getAccessToken, getPublicSettings
`/[locale]/categories/[slug]` | app/[locale]/(store)/categories/[slug]/page.tsx:1 | Metadata, getTranslations, getStoreCategory, TitleBand, CatalogueState, JsonLd, Image
`/[locale]/categories` | app/[locale]/(store)/categories/page.tsx:1 | Metadata, getTranslations, getStoreCategories, JsonLd, TitleBand, CatalogueState, CategoryCard
`/[locale]/checkout` | app/[locale]/(store)/checkout/page.tsx:1 | CheckoutView, Metadata, getTranslations, getStoreProduct, getPublicSettings
`/[locale]/orders/[id]` | app/[locale]/(store)/orders/[id]/page.tsx:1 | OrderView
`/[locale]` | app/[locale]/(store)/page.tsx:1 | HomeAbout, HomeCategories, HomeFaq, HomeHero, HomeHow, HomeProducts, Metadata
`/[locale]/products/[slug]` | app/[locale]/(store)/products/[slug]/page.tsx:1 | ProductView, Metadata, getTranslations, getStoreProduct, getPublicSettings, TitleBand, CatalogueState
`/[locale]/shop` | app/[locale]/(store)/shop/page.tsx:1 | Metadata, getTranslations, getStoreProducts, JsonLd, TitleBand, InputGroup, InputGroupAddon
`/[locale]/[...rest]` | app/[locale]/[...rest]/page.tsx:1 | See entry
`/robots.txt` | app/robots.ts:1 | See entry
`/sitemap.xml` | app/sitemap.ts:1 | Entry, MetadataRoute, getStoreSitemap

**components/ui/** · `accordion.tsx:1`, `alert.tsx:1`, `avatar.tsx:1`, `badge.tsx:1`, `breadcrumb.tsx:1`, `button-group.tsx:1`, `button.tsx:1`, `card.tsx:1`, `checkbox.tsx:1`, `chip.tsx:1`, `combobox.tsx:1`, `command.tsx:1`, `context-menu.tsx:1`, `countdown.tsx:1`, `dialog.tsx:1`, `dropdown-menu.tsx:1`, `empty.tsx:1`, `field.tsx:1`, `icon-box.tsx:1`, `illustration.tsx:1`, `input-group.tsx:1`, `input-otp.tsx:1`, `input.tsx:1`, `item.tsx:1`, `key-value.tsx:1`, `label.tsx:1`, `ltr.tsx:1`, `nav.tsx:1`, `pagination.tsx:1`, `popover.tsx:1`, `price.tsx:1`, `progress.tsx:1`, `radio-group.tsx:1`, `responsive-popover.tsx:1`, `section-heading.tsx:1`, `select.tsx:1`, `separator.tsx:1`, `sheet.tsx:1`, `skeleton.tsx:1`, `slider.tsx:1`, `sonner.tsx:1`, `spinner.tsx:1`, `steps.tsx:1`, `switch.tsx:1`, `table.tsx:1`, `tabs.tsx:1`, `textarea.tsx:1`, `toggle-group.tsx:1`, `tooltip.tsx:1`

**components/features/** · `auth/password-input.tsx:1`, `auth/phone-input.tsx:1`, `catalogue/catalogue-pagination.tsx:1`, `catalogue/catalogue-state.tsx:1`, `catalogue/category-card.tsx:1`, `catalogue/kind-filter.tsx:1`, `catalogue/price.tsx:1`, `catalogue/product-art.tsx:1`, `catalogue/product-card.tsx:1`, `catalogue/rail.tsx:1`, `catalogue/region.tsx:1`, `catalogue/shortcut.tsx:1`, `catalogue/to-catalogue-category.ts:1`, `catalogue/to-catalogue-product.ts:1`, `layout/bottom-nav.tsx:1`, `layout/brand-icons.tsx:1`, `layout/footer/footer-bar.tsx:1`, `layout/footer/footer-brand.tsx:1`, `layout/footer/footer-help.tsx:1`, `layout/footer/footer-links.tsx:1`, `layout/footer/index.tsx:1`, `layout/footer/payment-methods.tsx:1`, `layout/header/announcement-bar.tsx:1`, `layout/header/header-actions.tsx:1`, `layout/header/index.tsx:1`, `layout/header/language-switch.tsx:1`, `layout/header/links-bar.tsx:1`, `layout/header/logo.tsx:1`, `layout/header/main-bar.tsx:1`, `layout/header/mobile-search.tsx:1`, `layout/header/pc-search.tsx:1`, `layout/header/phone-account.tsx:1`, `layout/header/phone-bar.tsx:1`, `layout/header/phone-settings-bar.tsx:1`, `layout/header/sticky-bar.tsx:1`, `layout/header/theme-switch.tsx:1`, `layout/title-band.tsx:1`, `order/copy-input.tsx:1`, `order/order-status-badge.tsx:1`, `payment/payment-logos.tsx:1`, `product/content.tsx:1`, `product/game-id-input.tsx:1`, `product/gift-card-options.tsx:1`, `product/notes.tsx:1`, `product/package-options.tsx:1`, `product/player-id-steps.tsx:1`, `product/product-header.tsx:1`, `product/quantity-stepper.tsx:1`, `search/search-input.tsx:1`, `search/search-results.tsx:1`, `search/search-sheet.tsx:1`, `types.ts:1`

**lib/api/** · `avatar.api.ts:1`, `category.api.ts:1`, `home.api.ts:1`, `order.api.ts:1`, `product.api.ts:1`, `settings.api.ts:1`, `shop.api.ts:1`, `sitemap.api.ts:1`, `store-page.api.ts:1`, `user.api.ts:1`, `zone.api.ts:1`

**lib/services/** · `account.service.ts:1`, `auth.service.ts:1`, `catalog.service.ts:1`, `checkout.service.ts:1`, `order.service.ts:1`

### frontend

Pattern | Entry | Local imports and rendered components
---|---|---
`/[locale]/refresh` | app/[locale]/(auth)/refresh/page.tsx:1 | SessionRefresh, Suspense
`/[locale]/activity` | app/[locale]/(dashboard)/activity/page.tsx:1 | ActivityPage, Metadata, getTranslations
`/[locale]/categories/add-edit-categories/[[...slugs]]` | app/[locale]/(dashboard)/categories/add-edit-categories/[[...slugs]]/page.tsx:1 | CategoryForm, Metadata, getCategoryById, getTranslations, PageErrorState
`/[locale]/categories` | app/[locale]/(dashboard)/categories/page.tsx:1 | CategoriesPage, Metadata, getTranslations
`/[locale]/compare` | app/[locale]/(dashboard)/compare/page.tsx:1 | ComparePage, Metadata, getTranslations
`/[locale]/customers/[id]` | app/[locale]/(dashboard)/customers/[id]/page.tsx:1 | CustomerDetails, Metadata, getTranslations, PageErrorState, getCustomerById, getCustomerSummary, getOrders
`/[locale]/customers/add-edit-customer/[[...slugs]]` | app/[locale]/(dashboard)/customers/add-edit-customer/[[...slugs]]/page.tsx:1 | CustomerForm, Metadata, getTranslations, PageErrorState, getCustomerById
`/[locale]/customers` | app/[locale]/(dashboard)/customers/page.tsx:1 | CustomersPage, Metadata, getTranslations
`/[locale]/orders/[id]` | app/[locale]/(dashboard)/orders/[id]/page.tsx:1 | OrderDetailsView, Metadata, getTranslations, PageErrorState, getOrderById
`/[locale]/orders` | app/[locale]/(dashboard)/orders/page.tsx:1 | OrdersPage, Metadata, getTranslations
`/[locale]` | app/[locale]/(dashboard)/page.tsx:1 | OverviewPage, Metadata, getTranslations
`/[locale]/pages/[key]` | app/[locale]/(dashboard)/pages/[key]/page.tsx:1 | StorePagePage, Metadata
`/[locale]/pages/avatars` | app/[locale]/(dashboard)/pages/avatars/page.tsx:1 | AvatarsPage, Metadata, getTranslations
`/[locale]/pages/home` | app/[locale]/(dashboard)/pages/home/page.tsx:1 | HomePageManager, Metadata, getTranslations
`/[locale]/pages/store` | app/[locale]/(dashboard)/pages/store/page.tsx:1 | StorePageManager, Metadata, getTranslations
`/[locale]/products/add-edit-products/[[...slugs]]` | app/[locale]/(dashboard)/products/add-edit-products/[[...slugs]]/page.tsx:1 | ProductForm, Metadata, getCategories, getProductById, getProductPackages, getTranslations, PageErrorState
`/[locale]/products` | app/[locale]/(dashboard)/products/page.tsx:1 | ProductsPage, Metadata, getTranslations
`/[locale]/products/preview/[id]` | app/[locale]/(dashboard)/products/preview/[id]/page.tsx:1 | StorePreview, Metadata, getTranslations, getProductById, getProductPackages, PageErrorState
`/[locale]/providers/[id]` | app/[locale]/(dashboard)/providers/[id]/page.tsx:1 | ProviderDetailsPage, Metadata, getTranslations
`/[locale]/providers` | app/[locale]/(dashboard)/providers/page.tsx:1 | ProvidersPage, Metadata, getTranslations
`/[locale]/regions/add-edit-regions/[[...slugs]]` | app/[locale]/(dashboard)/regions/add-edit-regions/[[...slugs]]/page.tsx:1 | RegionForm, Metadata, getRegionById, getTranslations, PageErrorState
`/[locale]/regions` | app/[locale]/(dashboard)/regions/page.tsx:1 | RegionsPage, Metadata, getTranslations
`/[locale]/settings` | app/[locale]/(dashboard)/settings/page.tsx:1 | SettingsForm, Metadata, getTranslations, getSettings, PageErrorState
`/[locale]/zones/add-edit-zones/[[...slugs]]` | app/[locale]/(dashboard)/zones/add-edit-zones/[[...slugs]]/page.tsx:1 | ZoneForm, Metadata, getZoneById, getTranslations, PageErrorState
`/[locale]/zones` | app/[locale]/(dashboard)/zones/page.tsx:1 | ZonesPage, Metadata, getTranslations
`/[locale]/[...rest]` | app/[locale]/[...rest]/page.tsx:1 | See entry
`/[locale]/login` | app/[locale]/login/page.tsx:1 | LoginPage, Metadata, getTranslations
`/api/auth/[...nextauth]` | app/api/auth/[...nextauth]/route.ts:1 | See entry

**components/ui/** · `accordion.tsx:1`, `alert-dialog.tsx:1`, `alert.tsx:1`, `badge.tsx:1`, `button.tsx:1`, `calendar.tsx:1`, `card.tsx:1`, `checkbox.tsx:1`, `collapsible.tsx:1`, `command.tsx:1`, `dialog.tsx:1`, `dropdown-menu.tsx:1`, `form.tsx:1`, `input-otp.tsx:1`, `input.tsx:1`, `label.tsx:1`, `popover.tsx:1`, `radio-group.tsx:1`, `scroll-area.tsx:1`, `select.tsx:1`, `separator.tsx:1`, `sheet.tsx:1`, `sidebar.tsx:1`, `skeleton.tsx:1`, `sonner.tsx:1`, `switch.tsx:1`, `table.tsx:1`, `tabs.tsx:1`, `textarea.tsx:1`, `toast.tsx:1`, `tooltip.tsx:1`

**lib/api/** · `activity.api.ts:1`, `avatar.api.ts:1`, `category.api.ts:1`, `compare.api.ts:1`, `customer.api.ts:1`, `exchange-rate.api.ts:1`, `home-page.api.ts:1`, `home-slide.api.ts:1`, `order.api.ts:1`, `overview.api.ts:1`, `product.api.ts:1`, `provider.api.ts:1`, `region.api.ts:1`, `settings.api.ts:1`, `store-page.api.ts:1`, `zone.api.ts:1`

**lib/services/** · `auth.service.ts:1`, `avatar.service.ts:1`, `category.service.ts:1`, `content-template.service.ts:1`, `customer.service.ts:1`, `home-page.service.ts:1`, `order.service.ts:1`, `product-package.service.ts:1`, `product.service.ts:1`, `provider.service.ts:1`, `region.service.ts:1`, `settings.service.ts:1`, `store-content.service.ts:1`, `store-page.service.ts:1`, `zone.service.ts:1`

## 7. Configuration

A local store or dashboard needs only its own .env.local with the Dev API_URL. A local backend is for isolated work: a throwaway database (backend/docker-compose.yml, or port 5433 for tests), uploads on disk, no R2 and no live Cashly key, enforced in backend/src/config/env.ts and backend/src/lib/isolated-database.ts. Keep real SMTP and live purchases out of testing. Dev needs its own database, origins, secrets, shared store/API trust key for that stack, prefixed R2 writes, Cashly sandbox and restricted supplier purchases. Production uses live payments, live suppliers and unprefixed R2 objects. See docs/COOLIFY_DEPLOYMENT.md:286–307,588–599 and backend/src/config/env.ts:188–210,265–271. This is intended configuration. Deployed settings are not verified.

API variables are declared in backend/src/config/env.ts. Compose lines refer to docker-compose.prod.yml and indicate explicit wiring, not actual deployed settings.

Variable | Purpose | Declaration | Compose
---|---|---|---
NODE_ENV | Runtime mode | 14 | 57
PORT | API listener | 15 | 58
PUBLIC_URL | Public API and callback origin | 18 | 65
UPLOAD_DIR | Disk image root | 23 | —
R2_ACCOUNT_ID | Storage account | 26 | 72
R2_ACCESS_KEY_ID | Storage client identity | 27 | 73
R2_SECRET_ACCESS_KEY | Storage signing credential | 28 | 74
R2_BUCKET | Image bucket | 29 | 75
R2_PUBLIC_URL | Image delivery origin | 31 | 76
R2_KEY_PREFIX | Object namespace | 38 | 78
APP_URL | Application link origin | 50 | 66
DATABASE_URL | Prisma connection | 56 | 40
JWT_ACCESS_SECRET | JWT signing material | 58 | 68
JWT_ACCESS_EXPIRES_IN | Access lifetime | 60 | —
JWT_ISSUER | Token issuer | 64 | —
REFRESH_TOKEN_EXPIRES_DAYS | Refresh lifetime | 66 | —
CUSTOMER_ACCESS_TOKEN_EXPIRES_IN | Customer access lifetime | 71 | —
CUSTOMER_REFRESH_TOKEN_EXPIRES_DAYS | Customer refresh lifetime | 76 | —
EMAIL_CODE_EXPIRES_MINUTES | Email proof lifetime | 78 | —
EMAIL_CODE_RESEND_SECONDS | Resend cooldown | 79 | —
EMAIL_CODE_MAX_ATTEMPTS | Attempts per challenge | 80 | —
EMAIL_CODE_MAX_SENDS_PER_HOUR | Hourly email send cap | 82 | —
EMAIL_CODE_MAX_FAILURES_PER_DAY | Daily failure cap | 84 | —
RESET_PASSWORD_EXPIRES_MINUTES | Reset link lifetime | 85 | —
CORS_ORIGIN | Allowed browser origins | 88 | 67
TRUST_PROXY | Trusted proxy depth | 90 | 61
STORE_SERVER_KEY | Store request authentication | 96 | 71
CLUSTER_WORKERS | Process count | 98 | 63
LOG_LEVEL | Logging threshold | 100 | 64
SMTP_HOST | Mail host | 102 | 79
SMTP_PORT | Mail port | 103 | 80
SMTP_USER | Mail identity | 104 | 81
SMTP_PASSWORD | Mail credential | 105 | 82
EMAIL_FROM | Sender address | 106 | 83
ALERT_EMAIL | Owner inbox for problem alerts (`modules/alerts`); empty = off | — | —
FOXRELOAD_API_KEY | FoxReload access | 109 | 90
FOXRELOAD_DEFAULT_LANGUAGE | Catalog language | 110 | —
FOXRELOAD_DEFAULT_CURRENCY | Catalog currency | 111 | —
FOXRELOAD_TEST_MODE | Mock purchase restriction | 118 | 92
GALAXYLINK_CLIENT_ID | GalaxyLink identity | 119 | 93
GALAXYLINK_API_KEY | GalaxyLink access | 120 | 94
GAMESDROP_SHOP_TOKEN | GamesDrop shop access | 121 | 95
GAMESDROP_TEST_MODE | Test offer restriction | 127 | 97
CASHLY_SECRET_KEY | Cashly API access | 139 | 86
CASHLY_WEBHOOK_SECRET | Cashly event verification | 140 | 87
CASHLY_BASE_URL | Payment API origin | 141 | —
CASHLY_SANDBOX | Payment environment | 146 | 88
JUST2PAY_ENABLED, _API_URL, _API_KEY, _WEBHOOK_SECRET, _SANDBOX | Card payments, simulated only ([JUST2PAY.md](JUST2PAY.md)) | config/env.ts | docker-compose.prod.yml
SMS_PROVIDER | SMS transport | 152 | 84
CODES_ENCRYPTION_KEY | Voucher encryption | 158 | 69
PROVIDER_LOOKUP_DAILY_LIMIT | Player lookup budget | 167 | 103
SMS_SENDER_NAME | SMS sender | 169 | —
SMS_DAILY_LIMIT | SMS budget | 171 | —
PROVIDER_SYNC_INTERVAL_MINUTES | Catalog sync cadence | 173 | 102

Additional names | Consumer and purpose | Source
---|---|---
POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB | Postgres bootstrap identity, authentication and database | docker-compose.prod.yml:16–25
CHECKPOINT_DISABLE | Local tooling telemetry control | backend/docker-compose.yml:20–40
API_URL, IMAGES_URL | API and image origins in both Next apps | frontend/next.config.ts:5–9, frontend-store/next.config.ts:10, frontend-store/src/lib/connection/config.ts:6
NEXTAUTH_URL, NEXTAUTH_SECRET | Dashboard auth origin and session protection | frontend/.env.example:9–10, frontend/src/auth.ts:44
NEXT_PUBLIC_STORE_URL | Dashboard build link to store | docker-compose.prod.yml:131
API_LOG, NODE_ENV | Logging and runtime behavior across frontends | frontend/src/lib/connection/api-logger.ts:19–21, frontend-store/src/lib/connection/api-logger.ts:7
STORE_URL | Store canonical origin from NEXT_PUBLIC_STORE_URL at build and runtime | frontend-store/src/config/site.ts:12
STORE_SERVER_KEY, STORE_TRUST_PROXY | Store request trust and forwarded IP hops | frontend-store/src/lib/connection/client-ip.ts:11–26
TEST_DATABASE_URL | Disposable test database only | backend/src/lib/isolated-database.ts, backend/scripts/verify.mjs:91–92

## 8. Working agreements and enforcement

| Scope | Required practice | Enforcement or review point |
|---|---|---|
| Git | Branch each change from current origin/dev. PR to dev for user merge. No direct commits or pushes to dev or main. Explicit approval for commit, push or deploy. Never track local env files or .claude/launch.json. | Brief and frontend-store/CLAUDE.md:11–15. Review policy. Branch protection not verified. |
| Operational safety | Never expose secrets, send real test mail, write to shared storage during review, change global payment webhooks or manipulate production data. | Brief, backend/AGENTS.md:54–75, docs/COOLIFY_DEPLOYMENT.md:609–624. Operator controls. |
| Structure | Prioritize security, performance and simplicity in that order. Match users, kebab-case files, named exports except routers, relative imports, minimal dependencies and rationale-only comments. Keep routes declarative with doc(), controllers parsing and responding, services HTTP-independent and schemas independent of services. Use centralized ApiError handling and Express async propagation. | backend/AGENTS.md:1–60, backend/.claude/skills/new-module/SKILL.md:6–26, backend/src/app.ts:79–80. Add requests.http examples and review Swagger. |
| Security | Strict Zod bodies, bounded strings, shared validators, nonempty partial updates. Authenticate then authorize by permission, check ownership in services and conceal inaccessible records with 404. Use explicit projections, safe tagged queries, password helpers, hashed random tokens, atomic single use, uniform account recovery responses and timing. Rate-limit sensitive actions. Centralize env validation and example declarations, redact logs and preserve security headers, CORS, simple queries, payload bounds, no-store and JWT algorithm restrictions. | backend/AGENTS.md:54–76, backend/src/app.ts:24–56, backend/src/middlewares/auth.ts:47–67, backend/src/modules/orders/orders.service.ts:416–423, backend/.claude/skills/security-review/SKILL.md:6–30. |
| Performance | Paginate every list, maximum 100, count and fetch in one transaction. Select narrowly, index filters, sorts and relations, batch writes, avoid N+1, parallelize independent reads, avoid blocking work and send email in background. Consider indexed search at scale. | backend/AGENTS.md:75–90, backend/src/utils/pagination.ts:1, backend/src/modules/orders/orders.service.ts:399–415. |
| Schema | UUIDs, timestamps, camelCase fields, plural snake_case tables, bounded text, explicit delete actions, filter-first composite indexes. Format, validate, generate a named migration, inspect SQL for data loss, required columns and locks. Confirm destructive changes, update selects and commit approved migrations. Never rewrite applied migrations, reset shared databases or bypass history with db push. | backend/.claude/skills/prisma-change/SKILL.md:6–26 and backend/AGENTS.md:89–109. |
| Frontends | Consult installed Next guides before coding and heed upgrade reminders. Dashboard follows Acwady conventions, thin pages, translated schema hooks, shadcn field messages, action-owned hooks, centralized logging and session helpers. Keep token-bearing auth services server-only. | frontend/AGENTS.md:1–70, frontend-store/AGENTS.md:1–18. |
| Store | Phone-first Tailwind and global tokens only. Keep every action accessible. Reuse kit variants, preserve inputs, put shared features outside the kit and page-only components beside routes. Follow approved designs and keep handover, design, component and data docs aligned. Arabic RTL first with complete English, logical spacing and isolated Latin text. Preserve full artwork without placeholders or mirroring. No invented claims, game passwords or real preview actions. Hide previews in production. No cross-app changes without approval. Use centralized calls and localized toasts. | Brief, frontend-store/CLAUDE.md:3–25, frontend-store/src/lib/fonts/index.ts:8–11. Editorial and visual review. |
| Product copy | Verify changing packages, bonuses and player requirements. Follow dashboard section order, bilingual limits and mark uncertain facts for verification. | docs/prompts/product-data-prompt.md:3–18. |
| Verification | Run npm run check per app when changing code. Use backend verify, targeted manual requests, larger frontend builds and diff review. Auth, permissions, user data or query edits require security then performance review. | backend/CLAUDE.md:3–8, backend/AGENTS.md:95–109, docs/DEVELOPMENT.md:62–102, frontend-store/CLAUDE.md:25. |

### Build, CI and history

Backend image startup includes migration deployment by default. Production Compose overrides the API command and separates migration from serving. The Next images use staged builds and run server.js (backend/Dockerfile:2–36, docker-compose.prod.yml:34–55, frontend/Dockerfile:6–46, frontend-store/Dockerfile:7–45). CI runs change detection, backend validation, checks, builds, migrations and tests, separate frontend checks and builds, Docker jobs, dependency audit and a final gate (.github/workflows/ci.yml:34–71,108–148,156–237,239–350). Local verify compares with origin/main, independently of the required feature branch base (docs/DEVELOPMENT.md:82–94).

The local git log --oneline -200 includes scoped imperative fixes and tests alongside older descriptive subjects. Examples include 6521b0b (payment isolation, merged in #29 at 1916a3b), 8522089 (limits test) and 0b535c4 (image paths, Dev promotion #31 at 68f686c). Use a concise scope and explain behavior, test evidence and rollout implications in PRs. Git objects establish subjects and merges. Remote PR discussion and required templates are not verified.

## 9. Fixes and remaining risks

| Area | Current behavior and evidence |
|---|---|
| Payment eligibility | Both entry points call orderDraft and prepareOrder. eligibleOffers enforces server affinity, excludes noTestMode for tests and excludes testOnly() for real orders before charging. The worker rechecks at delivery. No match produces a stock conflict. A later balance or stock change can still prevent delivery. See backend/src/modules/orders/orders.offers.ts:20–26, orders.service.ts:212–226 and orders.fulfillment.ts:265 in that directory, backend/src/modules/checkout/checkout.service.ts:109, backend/test/checkout.test.ts:113–134. |
| Customer boundary | isCustomer lives in backend/src/config/roles.ts:46. Replay and zone assignment use it at backend/src/modules/checkout/checkout.service.ts:185 and backend/src/modules/orders/orders.service.ts:337. Staff replay rejection is tested at backend/test/checkout.test.ts:304. |
| Profit | Admin detail includes profitBasis identifying a current-rate estimate. No historical rate is stored. See backend/src/modules/orders/orders.service.ts:91–103, frontend/src/types/order.d.ts:80 and frontend/messages/ar.json:1225 and en.json:1225. |
| Read feedback | In frontend-store/src/app/[locale]/(store)/, page.tsx:55 passes localized text into _components/home-read-toast.tsx:5. orders/[id]/_components/order-view.tsx:44 and account/_components/orders-section.tsx:69 toast read errors and keep navigation or retry controls. The helper deduplicates the same error object (frontend-store/src/hooks/use-error-toast.ts:13–23). |
| Bounded selectors | Active zones are limited to 250 and registered provider rows to 100 with the original response contracts (backend/src/modules/store/store.service.ts:63–72 and backend/src/modules/providers/providers.service.ts:64–72). Revisit the caps before expanding beyond these sizes. |
| Configuration | backend/.env.example:102–104 documents the optional Cashly origin. docker-compose.prod.yml:167,172 passes the existing per-stack NEXT_PUBLIC_STORE_URL to STORE_URL for build and runtime. See docs/COOLIFY_DEPLOYMENT.md:195–198,588–599. |
| Checks | Both Next apps include Prettier in check (frontend/package.json:12–13, frontend-store/package.json:12–13). Local scratch and generated files stay outside formatting. See each app’s .prettierignore:1. |

### Report-only review

**Price display.** No direct storefront import of frontend-store/src/components/ui/price.tsx was found. The catalogue implementation serves Amount in account orders, checkout, order detail and product selection (the respective orders-section.tsx:9, checkout-view.tsx:8, order-view.tsx:7 and product-view.tsx:9 under the store route). Under frontend-store/src/components/features/, catalogue/product-card.tsx:17 uses Amount and discountPct, product/gift-card-options.tsx:21 uses FaceValue and product/package-options.tsx:23 uses Amount, DiscountTag, Price and PriceLoading. Preserve the kit inputs. Share internal currency formatting and accessible price markup through kit variants. Keep voucher face value and discount calculations in the catalogue layer. Compare Arabic and English rendering before migrating callers.

**Combined checkout.** The public route remains available at backend/src/modules/checkout/checkout.routes.ts:26–34. The storefront exposes checkoutService via useCheckout (frontend-store/src/hooks/use-orders.ts:51–61). No mounted caller of that hook was found. CheckoutView uses usePlaceOrder at frontend-store/src/app/[locale]/(store)/checkout/_components/checkout-view.tsx:57. External consumers are not verified.

**Reconciliation.** Cashly callbacks and invoice polling resolve old sessions through findTarget and confirmPayment (backend/src/modules/payments/payments.service.ts:145–151,274,410–491). confirmCheckoutPayment calls completeCheckout (backend/src/modules/checkout/checkout.service.ts:276–305). The worker schedules cleanupCheckouts and checkUnpaidInvoices (backend/src/modules/orders/orders.fulfillment.ts:121–124). Preserve this path pending confirmation that outstanding obligations have cleared.

**Verification.** The local Docker-backed backend suite passed 547 tests across 21 files. Both Next production builds passed with a loopback API. Browser behavior and deployed settings were not verified.

## 10. Open questions

- Which external clients use combined checkout and how many old payment sessions remain? See §9. Not verified.
- Are Dev and Production Coolify settings, bucket permissions and branch protections configured as intended? See docs/COOLIFY_DEPLOYMENT.md:588–599. Not verified.
