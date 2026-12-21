\set ON_ERROR_STOP on
\if :{?approved_provider_retirement}
\else
  \echo Pass -v approved_provider_retirement=true only after review of the target impact report.
  SELECT 1 / 0;
\endif
\if :approved_provider_retirement
\else
  SELECT 1 / 0;
\endif
\if :{?expected_database}
\else
  \echo Pass -v expected_database with the reviewed target database name.
  SELECT 1 / 0;
\endif

BEGIN;
SET LOCAL lock_timeout = '5s';
SELECT set_config('gamearc.retirement_database', :'expected_database', true);
-- Run under maintenance with provider workers stopped. Freeze the scope and dependencies.
LOCK TABLE providers, topups, gift_cards, package_offers, order_attempts,
  products, product_regions, product_packages IN SHARE ROW EXCLUSIVE MODE;

DO $$
BEGIN
  IF current_database() <> current_setting('gamearc.retirement_database') THEN
    RAISE EXCEPTION 'Provider retirement connected to an unexpected database';
  END IF;
  IF EXISTS (
    SELECT 1 FROM order_attempts a JOIN providers p ON p.id = a."providerId"
    WHERE p.slug IN ('fazercards', 'resellcodes') AND a.status IN ('PROCESSING', 'UNKNOWN')
  ) THEN
    RAISE EXCEPTION 'Retiring providers still have unresolved order attempts';
  END IF;
  IF EXISTS (
    SELECT 1 FROM providers p
    WHERE p.slug IN ('fazercards', 'resellcodes') AND p."syncStatus" = 'RUNNING'
  ) THEN
    RAISE EXCEPTION 'Retiring providers still have running catalogue syncs';
  END IF;
END $$;

CREATE TEMP TABLE retired_providers ON COMMIT DROP AS
SELECT id FROM providers WHERE slug IN ('fazercards', 'resellcodes');

CREATE TEMP TABLE retired_offers ON COMMIT DROP AS
SELECT o.id, o."packageId"
FROM package_offers o
LEFT JOIN topups t ON t.id = o."topupId"
LEFT JOIN gift_cards g ON g.id = o."giftCardId"
WHERE t."providerId" IN (SELECT id FROM retired_providers)
   OR g."providerId" IN (SELECT id FROM retired_providers);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM retired_offers retired
    JOIN product_packages package ON package.id = retired."packageId"
    JOIN product_regions region ON region.id = package."productRegionId"
    JOIN products product ON product.id = region."productId"
    WHERE package."isActive" AND region."isActive" AND product."isActive"
    AND NOT EXISTS (
      SELECT 1 FROM package_offers o
      LEFT JOIN topups t ON t.id = o."topupId"
      LEFT JOIN gift_cards g ON g.id = o."giftCardId"
      JOIN providers p ON p.id = COALESCE(t."providerId", g."providerId")
      WHERE o."packageId" = package.id
        AND p.slug IN ('foxreload', 'gamesdrop', 'galaxylink') AND p."isActive"
        AND COALESCE(t."inStock", g."inStock", false)
        AND COALESCE(t."providerPrice", g."providerPrice") > 0
    )
  ) THEN
    RAISE EXCEPTION 'An active package would lose its last recorded available supplier';
  END IF;
END $$;

DELETE FROM package_offers o USING retired_offers r WHERE o.id = r.id;

-- Keep the original inventory IDs used by historical attempts.
DELETE FROM gift_cards g
WHERE g."providerId" IN (SELECT id FROM retired_providers)
  AND NOT EXISTS (SELECT 1 FROM order_attempts a WHERE a."giftCardId" = g.id);

DELETE FROM topups t
WHERE t."providerId" IN (SELECT id FROM retired_providers)
  AND t."providerSku" IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM order_attempts a WHERE a."topupId" = t.id)
  AND NOT EXISTS (SELECT 1 FROM topups child WHERE child."parentId" = t.id);

-- Only remove empty game records owned by the retiring provider. Some parent rows are shared.
DELETE FROM topups t
WHERE t."providerId" IN (SELECT id FROM retired_providers)
  AND t."providerSku" IS NULL
  AND NOT EXISTS (SELECT 1 FROM order_attempts a WHERE a."topupId" = t.id)
  AND NOT EXISTS (SELECT 1 FROM topups child WHERE child."parentId" = t.id);

UPDATE providers p SET "isActive" = false, "updatedAt" = CURRENT_TIMESTAMP
WHERE p.id IN (SELECT id FROM retired_providers) AND p."isActive";

DELETE FROM providers p
WHERE p.id IN (SELECT id FROM retired_providers)
  AND NOT EXISTS (SELECT 1 FROM order_attempts a WHERE a."providerId" = p.id)
  AND NOT EXISTS (SELECT 1 FROM topups t WHERE t."providerId" = p.id)
  AND NOT EXISTS (SELECT 1 FROM gift_cards g WHERE g."providerId" = p.id);

COMMIT;
