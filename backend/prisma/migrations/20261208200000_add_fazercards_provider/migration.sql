-- FazerCards, a fourth provider. Its key is an env var (FAZERCARDS_API_KEY), never stored here.
INSERT INTO "providers" ("id", "slug", "name", "apiBaseUrl", "settings", "updatedAt") VALUES
  (gen_random_uuid()::text, 'fazercards', 'FazerCards', 'https://api.fzr.cards/api/v2', '{}', CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;
