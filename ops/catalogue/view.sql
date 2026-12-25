-- The commercial catalogue of one database as rows (tbl, doc): what a catalogue migration copies and compares.
-- Never customers, staff, orders, payments, sessions, suppliers' settings or stock, or store switches.
CREATE TEMP VIEW cat(tbl, doc) AS
  SELECT 'regions', to_jsonb(t) FROM regions t
  UNION ALL SELECT 'categories', to_jsonb(t) FROM categories t
  UNION ALL SELECT 'category_slug_redirects', to_jsonb(t) FROM category_slug_redirects t
  UNION ALL SELECT 'products', to_jsonb(t) FROM products t
  UNION ALL SELECT 'product_slug_redirects', to_jsonb(t) FROM product_slug_redirects t
  UNION ALL SELECT 'product_regions', to_jsonb(t) FROM product_regions t
  UNION ALL SELECT 'product_package_groups', to_jsonb(t) FROM product_package_groups t
  UNION ALL SELECT 'product_packages', to_jsonb(t) FROM product_packages t
  UNION ALL SELECT 'package_prices', to_jsonb(t) FROM package_prices t
  UNION ALL SELECT 'product_checkout_fields', to_jsonb(t) FROM product_checkout_fields t
  UNION ALL SELECT 'product_tags', to_jsonb(t) FROM product_tags t
  UNION ALL SELECT 'product_steps', to_jsonb(t) FROM product_steps t
  UNION ALL SELECT 'product_faqs', to_jsonb(t) FROM product_faqs t
  UNION ALL SELECT 'home_sections', to_jsonb(t) FROM home_sections t
  UNION ALL SELECT 'home_section_items', to_jsonb(t) FROM home_section_items t
  UNION ALL SELECT 'home_slides', to_jsonb(t) FROM home_slides t
  UNION ALL SELECT 'home_faqs', to_jsonb(t) FROM home_faqs t
  UNION ALL SELECT 'store_pages', to_jsonb(t) FROM store_pages t
  -- A link names the supplier and its item number: each database has its own ids for supplier items
  UNION ALL SELECT 'package_offers', jsonb_build_object('id', o.id, 'packageId', o."packageId", 'createdAt', o."createdAt",
      'kind', CASE WHEN o."topupId" IS NULL THEN 'giftCard' ELSE 'topup' END,
      'provider', p.slug, 'sku', coalesce(t."providerSku", g."providerSku"))
    FROM package_offers o LEFT JOIN topups t ON t.id = o."topupId" LEFT JOIN gift_cards g ON g.id = o."giftCardId"
    JOIN providers p ON p.id = coalesce(t."providerId", g."providerId")
  -- Home page and search engine texts only; every other setting stays the destination's own
  UNION ALL SELECT 'store_settings', (SELECT jsonb_object_agg(key, value) FROM jsonb_each(to_jsonb(s))
      WHERE key = 'id' OR key ~ '^(announcement|homeMeta|storeMeta)') FROM store_settings s;
