-- Makes the catalogue equal to the rows in the temporary table src(tbl, doc), inside the caller's transaction.
-- Used to publish (src = Development's rows) and to roll back (src = Production's rows from before).
-- Settings: ga.expect = the fingerprint the catalogue must have now (empty = don't check); ga.publish = yes when src comes
-- from Development.
SET LOCAL lock_timeout = '10s';
SET LOCAL client_min_messages = warning;
-- Dashboard edits wait until this ends; shoppers keep reading
LOCK TABLE regions, categories, category_slug_redirects, products, product_slug_redirects, product_regions,
  product_package_groups, product_packages, package_prices, package_offers, product_checkout_fields, product_tags,
  product_steps, product_faqs, home_sections, home_section_items, home_slides, home_faqs, store_pages, store_settings
  IN SHARE ROW EXCLUSIVE MODE;
CREATE INDEX ON src (tbl, (doc->>'id'));
ANALYZE src;

DO $$ BEGIN
  IF current_setting('ga.expect') <> '' AND current_setting('ga.expect') <>
     (SELECT md5(string_agg(md5(tbl || doc::text), '' ORDER BY tbl, doc->>'id')) FROM cat) THEN
    RAISE EXCEPTION 'The catalogue was edited since it was prepared: prepare again'; END IF;
  IF (SELECT count(*) FROM src WHERE tbl = 'products') = 0 OR (SELECT count(*) FROM src WHERE tbl = 'store_settings') <> 1 THEN
    RAISE EXCEPTION 'The source rows are incomplete'; END IF;
  IF EXISTS (SELECT FROM src WHERE doc::text ~ 'dev\.(api\.)?gamearck\.com|/uploads/(dev|local)/|images\.gamearck\.com/(dev|local)/')
     AND current_setting('ga.publish') = 'yes' THEN
    RAISE EXCEPTION 'A text or picture points at Development: %', (SELECT string_agg(tbl || ' ' || (doc->>'id'), ', ') FROM
      (SELECT * FROM src WHERE doc::text ~ 'dev\.(api\.)?gamearck\.com|/uploads/(dev|local)/|images\.gamearck\.com/(dev|local)/' LIMIT 5) x); END IF;
  IF EXISTS (SELECT FROM src WHERE tbl = 'package_prices' AND NOT EXISTS (SELECT FROM zones z JOIN src s ON s.tbl = 'zone'
      AND s.doc->>'id' = z.id AND s.doc->>'code' = z.code AND s.doc->>'currency' = z."currencyCode" WHERE z.id = src.doc->>'zoneId')) THEN
    RAISE EXCEPTION 'A price is for a country that is different here'; END IF;
  IF EXISTS (SELECT FROM providers WHERE "syncStatus" = 'RUNNING') THEN
    RAISE EXCEPTION 'A supplier sync is running: try again when it ends'; END IF;
  IF EXISTS (SELECT FROM orders WHERE status IN ('PAID', 'PROCESSING') AND "waitingFor" IS NULL) THEN
    RAISE EXCEPTION 'An order is being delivered: try again when it ends'; END IF;
  IF EXISTS (SELECT FROM orders o WHERE (status = 'PENDING_PAYMENT' OR "waitingFor" IS NOT NULL) AND "packageId" IS NOT NULL
      AND NOT EXISTS (SELECT FROM src WHERE tbl = 'product_packages' AND doc->>'id' = o."packageId")) THEN
    RAISE EXCEPTION 'A customer is paying for, or waits for, a package this would remove: try again later'; END IF;
END $$;

CREATE TEMP TABLE result (ord serial, what text, removed int, added int, changed int) ON COMMIT DROP;
-- Orders and visits keep their rows; the database clears their link to a removed product. Printed so a rollback restores it
COPY (
  SELECT 'link', jsonb_build_object('id', id, 'table', t, 'productId', "productId", 'packageId', "packageId") FROM (
    SELECT 'orders' t, id, "productId", "packageId" FROM orders UNION ALL SELECT 'visitor_events', id::text, "productId", "packageId" FROM visitor_events) h
  WHERE ("productId" IS NOT NULL AND NOT EXISTS (SELECT FROM src WHERE tbl = 'products' AND doc->>'id' = h."productId"))
     OR ("packageId" IS NOT NULL AND NOT EXISTS (SELECT FROM src WHERE tbl = 'product_packages' AND doc->>'id' = h."packageId"))
) TO STDOUT;

-- Supplier items this database lacks. Its own are left alone: they are fresher here
DO $$ DECLARE n int; m int; BEGIN
  INSERT INTO topups SELECT (jsonb_populate_record(NULL::topups, doc || jsonb_build_object('providerId', p.id, 'parentId', NULL))).*
    FROM src LEFT JOIN providers p ON p.slug = doc->>'provider'
    WHERE tbl = 'item_topup' AND doc->>'parentId' IS NULL AND doc->>'providerSku' IS NULL
      AND NOT EXISTS (SELECT FROM topups t WHERE t.slug = doc->>'slug');
  GET DIAGNOSTICS m = ROW_COUNT;
  INSERT INTO topups SELECT (jsonb_populate_record(NULL::topups, doc || jsonb_build_object('providerId', p.id, 'parentId', parent.id))).*
    FROM src JOIN providers p ON p.slug = doc->>'provider' LEFT JOIN topups parent ON parent.slug = doc->>'parentSlug'
    WHERE tbl = 'item_topup' AND doc->>'providerSku' IS NOT NULL
      AND NOT EXISTS (SELECT FROM topups t WHERE t."providerId" = p.id AND t."providerSku" = doc->>'providerSku');
  GET DIAGNOSTICS n = ROW_COUNT;
  INSERT INTO result (what, removed, added, changed) VALUES ('supplier top-ups', 0, n + m, 0);
  INSERT INTO gift_cards SELECT (jsonb_populate_record(NULL::gift_cards, doc || jsonb_build_object('providerId', p.id))).*
    FROM src JOIN providers p ON p.slug = doc->>'provider'
    WHERE tbl = 'item_giftCard' AND NOT EXISTS (SELECT FROM gift_cards g WHERE g."providerId" = p.id AND g."providerSku" = doc->>'providerSku');
  GET DIAGNOSTICS n = ROW_COUNT;
  INSERT INTO result (what, removed, added, changed) VALUES ('supplier gift cards', 0, n, 0);
END $$;
CREATE TEMP TABLE links ON COMMIT DROP AS
  SELECT doc->>'id' id, doc->>'packageId' "packageId", t.id "topupId", g.id "giftCardId", (doc->>'createdAt')::timestamp "createdAt"
  FROM src LEFT JOIN providers p ON p.slug = doc->>'provider'
  LEFT JOIN topups t ON doc->>'kind' = 'topup' AND t."providerId" = p.id AND t."providerSku" = doc->>'sku'
  LEFT JOIN gift_cards g ON doc->>'kind' = 'giftCard' AND g."providerId" = p.id AND g."providerSku" = doc->>'sku'
  WHERE tbl = 'package_offers';
DO $$ BEGIN
  IF EXISTS (SELECT FROM links WHERE "topupId" IS NULL AND "giftCardId" IS NULL) THEN
    RAISE EXCEPTION 'A package link has no supplier item here (missing supplier or item): %', (SELECT string_agg(x, ', ') FROM
      (SELECT DISTINCT doc->>'provider' || ' ' || (doc->>'sku') x FROM links JOIN src ON tbl = 'package_offers' AND doc->>'id' = links.id
       WHERE "topupId" IS NULL AND "giftCardId" IS NULL LIMIT 5) m); END IF;
END $$;

-- Remove what src does not have (children first), then add and update (parents first)
DO $$ DECLARE
  tables text[] := ARRAY['regions', 'categories', 'category_slug_redirects', 'products', 'product_slug_redirects', 'product_regions',
    'product_package_groups', 'product_packages', 'package_prices', 'product_checkout_fields', 'product_tags', 'product_steps',
    'product_faqs', 'home_sections', 'home_section_items', 'home_slides', 'home_faqs', 'store_pages'];
  t text; i int; gone int; ins int; upd int; sets text; removed jsonb := '{}';
BEGIN
  DELETE FROM package_offers o WHERE NOT EXISTS (SELECT FROM links l WHERE l.id = o.id);
  GET DIAGNOSTICS gone = ROW_COUNT; removed := removed || jsonb_build_object('package_offers', gone);
  FOR i IN REVERSE array_length(tables, 1)..1 LOOP
    t := tables[i];
    EXECUTE format('DELETE FROM %I x WHERE NOT EXISTS (SELECT FROM src WHERE tbl = %L AND doc->>''id'' = x.id)', t, t);
    GET DIAGNOSTICS gone = ROW_COUNT; removed := removed || jsonb_build_object(t, gone);
  END LOOP;
  FOREACH t IN ARRAY tables LOOP
    SELECT string_agg(format('%I = excluded.%I', column_name, column_name), ', ') INTO sets
      FROM information_schema.columns WHERE table_schema = 'public' AND table_name = t AND column_name <> 'id';
    EXECUTE format('WITH w AS (INSERT INTO %1$I AS x SELECT (jsonb_populate_record(NULL::%1$I, doc)).* FROM src WHERE tbl = %1$L
      ON CONFLICT (id) DO UPDATE SET %2$s WHERE to_jsonb(x) IS DISTINCT FROM to_jsonb(excluded) RETURNING (xmax = 0) AS new)
      SELECT count(*) FILTER (WHERE new), count(*) FILTER (WHERE NOT new) FROM w', t, sets) INTO ins, upd;
    INSERT INTO result (what, removed, added, changed) VALUES (t, (removed->>t)::int, ins, upd);
  END LOOP;
  WITH w AS (INSERT INTO package_offers AS x (id, "packageId", "topupId", "giftCardId", "createdAt") SELECT * FROM links
    ON CONFLICT (id) DO UPDATE SET "packageId" = excluded."packageId", "topupId" = excluded."topupId", "giftCardId" = excluded."giftCardId", "createdAt" = excluded."createdAt"
    WHERE (x."packageId", x."topupId", x."giftCardId", x."createdAt") IS DISTINCT FROM (excluded."packageId", excluded."topupId", excluded."giftCardId", excluded."createdAt")
    RETURNING (xmax = 0) AS new)
  SELECT count(*) FILTER (WHERE new), count(*) FILTER (WHERE NOT new) INTO ins, upd FROM w;
  INSERT INTO result (what, removed, added, changed) VALUES ('package_offers', (removed->>'package_offers')::int, ins, upd);
  SELECT string_agg(format('%1$I = n.%1$I', column_name), ', ') INTO sets
    FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'store_settings' AND column_name ~ '^(announcement|homeMeta|storeMeta)';
  EXECUTE format('UPDATE store_settings s SET %s FROM (SELECT (jsonb_populate_record(NULL::store_settings, doc)).* FROM src WHERE tbl = ''store_settings'') n
    WHERE s.id = n.id AND (SELECT doc FROM cat WHERE tbl = ''store_settings'') IS DISTINCT FROM (SELECT doc FROM src WHERE tbl = ''store_settings'')', sets);
  GET DIAGNOSTICS upd = ROW_COUNT;
  INSERT INTO result (what, removed, added, changed) VALUES ('home and search texts', 0, 0, upd);
END $$;
-- Rollback only: the links a publish cleared
UPDATE orders o SET "productId" = doc->>'productId', "packageId" = doc->>'packageId' FROM src WHERE tbl = 'link' AND doc->>'table' = 'orders' AND doc->>'id' = o.id;
UPDATE visitor_events e SET "productId" = doc->>'productId', "packageId" = doc->>'packageId' FROM src WHERE tbl = 'link' AND doc->>'table' = 'visitor_events' AND (doc->>'id')::bigint = e.id;

-- The catalogue must now be exactly src, or nothing is kept
DO $$ BEGIN
  IF (SELECT md5(string_agg(md5(tbl || doc::text), '' ORDER BY tbl, doc->>'id')) FROM cat) IS DISTINCT FROM
     (SELECT md5(string_agg(md5(tbl || doc::text), '' ORDER BY tbl, doc->>'id')) FROM src WHERE tbl !~ '^(item_|zone$|link$)') THEN
    RAISE EXCEPTION 'The result differs from the source'; END IF;
END $$;
COPY (SELECT 'result', what, removed, added, changed FROM result ORDER BY ord) TO STDOUT;
