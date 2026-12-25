-- The change list people read. Runs on the rehearsal copy of Production; src = Development's rows.
WITH cur AS (
  SELECT k.id, k."isActive" AS active, p.slug || ' / ' || r.code || ' / ' || k."nameEn" AS name, x.price
  FROM product_packages k JOIN product_regions pr ON pr.id = k."productRegionId" JOIN products p ON p.id = pr."productId"
  JOIN regions r ON r.id = pr."regionId"
  LEFT JOIN (SELECT "packageId", string_agg(price::text, ' ' ORDER BY "zoneId") price FROM package_prices GROUP BY 1) x ON x."packageId" = k.id
), s AS MATERIALIZED (SELECT tbl, doc->>'id' id, doc FROM src), new AS (
  SELECT k.id, (k.doc->>'isActive')::boolean AS active, (p.doc->>'slug') || ' / ' || (r.doc->>'code') || ' / ' || (k.doc->>'nameEn') AS name, x.price
  FROM s k JOIN s pr ON pr.tbl = 'product_regions' AND pr.id = k.doc->>'productRegionId'
  JOIN s p ON p.tbl = 'products' AND p.id = pr.doc->>'productId' JOIN s r ON r.tbl = 'regions' AND r.id = pr.doc->>'regionId'
  LEFT JOIN (SELECT doc->>'packageId' pid, string_agg(doc->>'price', ' ' ORDER BY doc->>'zoneId') price FROM s WHERE tbl = 'package_prices' GROUP BY 1) x ON x.pid = k.id
  WHERE k.tbl = 'product_packages'
), lines AS (
  SELECT CASE WHEN n.id IS NULL THEN 'product removed' WHEN p.id IS NULL THEN 'product added' WHEN (n.doc->>'isActive')::boolean THEN 'product on' ELSE 'product off' END what,
    coalesce(p.slug, n.doc->>'slug') detail
  FROM products p FULL JOIN (SELECT * FROM s WHERE tbl = 'products') n ON n.id = p.id
  WHERE p.id IS NULL OR n.id IS NULL OR p."isActive" <> (n.doc->>'isActive')::boolean
  UNION ALL
  SELECT CASE WHEN new.id IS NULL THEN 'package removed' WHEN cur.id IS NULL THEN 'package added' WHEN new.active THEN 'package on' ELSE 'package off' END, coalesce(cur.name, new.name)
  FROM cur FULL JOIN new ON new.id = cur.id WHERE cur.id IS NULL OR new.id IS NULL OR cur.active <> new.active
  UNION ALL
  SELECT 'price', new.name || ': ' || coalesce(cur.price, 'none') || ' -> ' || coalesce(new.price, 'none')
  FROM cur JOIN new ON new.id = cur.id WHERE cur.price IS DISTINCT FROM new.price
)
SELECT what || E'\t' || detail FROM lines
ORDER BY array_position(ARRAY['product removed', 'package removed', 'product off', 'package off', 'price', 'product on', 'package on', 'product added'], what), detail;
