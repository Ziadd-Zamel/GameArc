-- ReSellCodes, a fifth provider. Its key is an env var (RESELLCODES_API_KEY), never stored here.
INSERT INTO "providers" ("id", "slug", "name", "apiBaseUrl", "settings", "updatedAt") VALUES
  (gen_random_uuid()::text, 'resellcodes', 'ReSellCodes', 'https://resell.codes/api/v1', '{}', CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;
