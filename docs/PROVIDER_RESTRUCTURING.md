# Provider restructuring and G2Bulk

The adapter registry contains FoxReload, GamesDrop, GalaxyLink and G2Bulk. FoxReload, GamesDrop and GalaxyLink retain their existing ordering adapters. G2Bulk is provisioned inactive. Once active and configured, G2Bulk can be assigned to compatible packages for checkout and fulfillment.

## Architecture and scope

The provider registry, admin endpoints, background synchronization, account balances and the common wholesale tables are under `backend/src/modules/providers`. `packages.service.ts` owns package linkage and catalogue display. `orders.offers.ts` and `orders.fulfillment.ts` own eligible offers, fallback and attempt handling. Paid orders are released from the existing Cashly payment flow. Delivered codes are sealed through the existing code vault.

G2Bulk uses the fixed HTTPS API origin and validates response bodies before handing data to the common synchronization writer. Implemented operations are account balance, game list, game catalogue, required fields, voucher list, player lookup and server lookup. Public requests omit credentials. The balance response exposes only the USD balance. Sync imports validated vouchers independently of top-ups. The common writer marks unseen SKUs unavailable only after the full sync succeeds. Manual catalogue sync can run without credentials while G2Bulk remains inactive. The background scheduler requires activation.

Game SKU identity uses the provider game code and denomination ID. Gift card identity uses the provider product ID. Voucher face value, wholesale cost and unlimited stock are represented separately. The comparison screen uses explicit market labels for G2Bulk and shows stock as unreported for direct top-ups. Character names, game-specific notes and server lists are not persisted in the current shared inventory model. No G2Bulk sync calls artwork backfill.

## Purchase and deployment gates

- Checkout and payment-link creation or renewal recheck eligible G2Bulk offers using live wholesale cost, wallet balance, and the availability or required fields reported by G2Bulk. Fulfillment repeats the check before purchasing. G2Bulk does not publish stock counts for direct top-ups.
- Before purchase, GameArc persists a UUID, sends it as the idempotency key, and includes it in the provider order description or remark. Uncertain purchases remain pending reconciliation. Polling recovers orders by that exact reference and checks voucher delivery or top-up status before any fallback.
- The storefront uses one player-verification endpoint. It tries eligible linked GalaxyLink, GamesDrop and G2Bulk adapters in supplier order. Provider-specific server IDs constrain verification to the selected supplier.
- The optional signed callback at /api/v1/webhooks/g2bulk prompts an authenticated status check. Polling also works without the callback. See [G2Bulk API documentation](https://g2bulk.com/docs).

## Retirement impact and approval

The saved Local, Development rehearsal and Production rehearsal exports each show 787 FazerCards package links across 750 packages and zero ReSellCodes package links. In each snapshot, 728 packages have another supported supplier link and 22 have none. All 22 currently lack an active product, region or package in those snapshots. The private report `provider-retirement-snapshot-impact.md` in the existing catalogue export directory contains package names, UUIDs, products and SKU details. Linked alternatives need target-specific compatibility, current availability, credentials, order mode and margin verification.

The read-only local `app_db` audit confirmed 787 links across 750 packages and 60 products. None of the affected local packages are active at all three catalogue levels. Twenty-two packages have no alternate link and 51 have no alternate with a recorded positive wholesale cost and in-stock item from an active provider. Neither retiring provider has a local order attempt. FazerCards has 4,115 top-up rows including game parents and 4,474 gift card rows. ReSellCodes has 1,584 top-up rows including game parents and 836 gift card rows. Both providers are inactive locally. Development and Production order attempts and live availability still require target checks.

`backend/prisma/provider-retirement-impact.sql` is the read-only target check. Run it against each intended target before switching versions. It lists inventory counts, order attempts by state, each affected package and supplier link, recorded alternatives and actual foreign keys. A supported and recorded alternative does not establish checkout or denomination compatibility.

Order attempts restrict deletion of their provider. Deleting referenced inventory would null attempt item references, and deleting inventory also cascades to package offers. The prepared manual transaction explicitly removes retired supplier links and preserves historical provider and item IDs when attempts refer to them. It keeps shared game parents and also stops on unresolved fulfillment, running sync or active packages with no recorded alternative. The approval flag alone does not establish safe coverage. Before deployment, resolve every `PROCESSING` or `UNKNOWN` attempt while the old lookup adapters are still available, verify active package eligibility, and review the effect of removing retired links from inactive products.

### Backup and rollback

1. Before approved cleanup, pause workers and take a full custom-format PostgreSQL backup of the exact target. Verify that `pg_restore` can read the full archive, record its checksum, and rehearse on an isolated copy.
2. Keep the previous application image and the existing secret configuration available privately during the rollback window. Do not expose secret values in review output.
3. Re-run the impact query, compare with the approved inventory and order-attempt counts, then execute `backend/prisma/provider-retirement-apply.sql` with `psql -X -v approved_provider_retirement=true -v expected_database=<reviewed-db-name> -f …` only after approval. This file is outside Prisma's automatic migrations.
4. Before commit, a failure aborts the transaction. For a committed cleanup, restore the backup into an isolated database and prepare a reviewed targeted restore of affected providers, game parents, inventory and links, in dependency order using the original IDs. Check current keys and dependencies before replay. Avoid restoring an old full backup over a database accepting new orders or payments. Roll back the application image independently if needed.

Remove `FAZERCARDS_API_KEY`, `FAZERCARDS_WEBHOOK_SECRET` and `RESELLCODES_API_KEY` from Coolify when the rollback window ends. The old FazerCards callback can then be removed from the supplier panel.

## Local configuration and release order

1. Apply the reviewed G2Bulk seed migration to an isolated local database when ready. It creates one inactive provider and has no schema change or credentials.
2. Configure `G2BULK_API_KEY` in the backend environment. Use the admin balance action for an approved connectivity test. It calls the account endpoint and records the last known balance in GameArc. Leave the key unset until credentials are ready. For optional push notifications, configure the backend G2BULK_WEBHOOK_SECRET with the G2Bulk signing secret and use the public HTTPS backend URL.
3. After live catalogue sync is approved, use the manual provider sync. Review that inventory against the complete GameArc package requirements, exchange rate and EGP retail margin. Approve any replacement mapping individually.
4. Rehearse retirement and rollback, complete the fulfillment release gates, then deploy to Development and verify checkout and fulfillment. Use the verified Development result before preparing Production. Keep the second commercial catalogue synchronization independent of provider retirement.
