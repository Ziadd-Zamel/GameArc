-- After view.sql. Every catalogue row, plus the supplier items the links use (for a destination that lacks them).
COPY (
  SELECT tbl, doc FROM (
    SELECT tbl, doc FROM cat
    UNION ALL SELECT 'item_topup', to_jsonb(t) || jsonb_build_object('provider', p.slug, 'parentSlug', parent.slug)
      FROM topups t LEFT JOIN providers p ON p.id = t."providerId" LEFT JOIN topups parent ON parent.id = t."parentId"
      WHERE t.id IN (SELECT "topupId" FROM package_offers)
         OR t.id IN (SELECT "parentId" FROM topups WHERE id IN (SELECT "topupId" FROM package_offers))
    UNION ALL SELECT 'item_giftCard', to_jsonb(g) || jsonb_build_object('provider', p.slug)
      FROM gift_cards g JOIN providers p ON p.id = g."providerId" WHERE g.id IN (SELECT "giftCardId" FROM package_offers)
    UNION ALL SELECT 'zone', jsonb_build_object('id', id, 'code', code, 'currency', "currencyCode") FROM zones
  ) x ORDER BY tbl, doc->>'id'
) TO STDOUT;
