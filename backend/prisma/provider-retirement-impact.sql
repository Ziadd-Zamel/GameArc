\set ON_ERROR_STOP on
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;

SELECT p.slug, p."isActive", p."syncStatus",
       (SELECT count(*) FROM topups t WHERE t."providerId" = p.id) AS topups,
       (SELECT count(*) FROM gift_cards g WHERE g."providerId" = p.id) AS gift_cards
FROM providers p WHERE p.slug IN ('fazercards', 'resellcodes') ORDER BY p.slug;

SELECT p.slug, a.status, count(*) AS attempts
FROM order_attempts a JOIN providers p ON p.id = a."providerId"
WHERE p.slug IN ('fazercards', 'resellcodes')
GROUP BY p.slug, a.status ORDER BY p.slug, a.status;

WITH links AS (
  SELECT po."packageId", p.slug, COALESCE(t."providerSku", g."providerSku") AS sku,
         p."isActive" AND COALESCE(t."inStock", g."inStock", false)
           AND COALESCE(t."providerPrice", g."providerPrice") > 0 AS recorded_available
  FROM package_offers po
  LEFT JOIN topups t ON t.id = po."topupId"
  LEFT JOIN gift_cards g ON g.id = po."giftCardId"
  JOIN providers p ON p.id = COALESCE(t."providerId", g."providerId")
)
SELECT product.slug AS product, package.id AS package_id, package."nameEn" AS package,
       product."isActive" AND region."isActive" AND package."isActive" AS active,
       removed.slug AS removed_provider, removed.sku AS removed_sku,
       ARRAY(SELECT DISTINCT alt.slug FROM links alt
             WHERE alt."packageId" = package.id
               AND alt.slug IN ('foxreload', 'gamesdrop', 'galaxylink')
             ORDER BY alt.slug) AS linked_alternatives,
       ARRAY(SELECT DISTINCT alt.slug FROM links alt
             WHERE alt."packageId" = package.id AND alt.recorded_available
               AND alt.slug IN ('foxreload', 'gamesdrop', 'galaxylink')
             ORDER BY alt.slug) AS recorded_available_alternatives
FROM links removed
JOIN product_packages package ON package.id = removed."packageId"
JOIN product_regions region ON region.id = package."productRegionId"
JOIN products product ON product.id = region."productId"
WHERE removed.slug IN ('fazercards', 'resellcodes')
ORDER BY product.slug, package.id, removed.slug, removed.sku;

SELECT conrelid::regclass AS referencing_table, pg_get_constraintdef(oid) AS foreign_key
FROM pg_constraint
WHERE contype = 'f' AND confrelid IN ('providers'::regclass, 'topups'::regclass, 'gift_cards'::regclass)
ORDER BY 1, 2;

COMMIT;
